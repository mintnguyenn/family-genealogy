import { afterEach, beforeEach, describe, expect, test } from 'bun:test'

import { ConnectorError, type Connector } from '@/connectors'
import {
  intercept,
  openSqlite,
  type TestConnector
} from '@/connectors/testing/sqlite'
import {
  familySettingsRepository,
  personsRepository,
  privateDetailsRepository,
  relationshipsRepository
} from '@/repositories'
import type { BackupPayload, ImportPayload } from '@/utils/backupPayload'

import {
  appendImport,
  exportBackup,
  LegacyRestoreError,
  restoreBackup
} from '.'

let db: TestConnector
let logged: typeof console.error

beforeEach(async () => {
  db = await openSqlite()
  logged = console.error
  console.error = () => {}
})
afterEach(() => {
  console.error = logged
  db.close()
})

/** A parent with private details, a child and an introduction. */
async function seed() {
  const persons = personsRepository(db.gateway)
  const parent = (await persons.create({ full_name: 'An', gender: 'male' }))!.id
  const child = (await persons.create({ full_name: 'Binh', gender: 'female' }))!
    .id
  await relationshipsRepository(db.gateway).create([
    { type: 'biological_child', person_a: parent, person_b: child }
  ])
  await privateDetailsRepository(db.gateway).save({
    person_id: parent,
    phone_number: '0900'
  })
  await familySettingsRepository(db.gateway).update({ introduction: 'Hello' })
  return { parent, child }
}

const asFile = (backup: BackupPayload) =>
  JSON.parse(JSON.stringify(backup)) as ImportPayload

/** What the tree and the settings hold, without what a restore sets anew. */
async function stored(gateway: Connector['gateway'] = db.gateway) {
  const { timestamp, ...rest } = await exportBackup(gateway)
  void timestamp
  return {
    ...rest,
    persons: rest.persons
      .map((person) => ({ ...person, created_at: '', updated_at: '' }))
      .sort((a, b) => a.id.localeCompare(b.id)),
    relationships: rest.relationships.map((link) => ({
      ...link,
      id: '',
      updated_at: ''
    }))
  }
}

// A data source that leaves settings to the caller. `missing` means it has no procedure.
const stepByStep = (missing = false, gateway = db.gateway) => ({
  gateway,
  procedures: {
    ...db.procedures,
    restoreBackup: async (
      ...args: Parameters<typeof db.procedures.restoreBackup>
    ) => {
      if (missing) throw new ConnectorError('missing_procedure', 'restore')
      const done = await db.procedures.restoreBackup(args[0])
      return { ...done, extrasRestored: false }
    },
    appendImport: async () => {
      throw new ConnectorError('missing_procedure', 'append')
    }
  }
})

describe('backup', () => {
  test('an export holds the tree and the settings', async () => {
    const { parent, child } = await seed()
    const backup = await exportBackup(db.gateway)
    expect(backup.persons.map((person) => person.id).sort()).toEqual(
      [parent, child].sort()
    )
    expect(backup.relationships).toMatchObject([
      { person_a: parent, person_b: child }
    ])
    expect(backup.person_details_private).toEqual([
      {
        person_id: parent,
        phone_number: '0900',
        occupation: null,
        current_residence: null
      }
    ])
    expect(backup.family_settings?.introduction).toBe('Hello')
  })

  test('the export of a branch keeps family settings and leaves out the other members', async () => {
    const { child } = await seed()
    const backup = await exportBackup(db.gateway, child)
    expect(backup.persons.map((person) => person.id)).toEqual([child])
    expect(backup.relationships).toEqual([])
    expect(backup.person_details_private).toEqual([])
    expect(backup.family_settings?.introduction).toBe('Hello')
  })

  test('a table the database lacks is left out; an unreadable tree fails the export', async () => {
    await seed()
    const old = intercept(db.gateway, (_operation, table) =>
      ['family_settings', 'gallery_item_persons'].includes(table)
        ? 'fail'
        : undefined
    )
    const backup = await exportBackup(old)
    expect(backup.persons).toHaveLength(2)
    expect(backup.gallery_item_persons).toEqual([])
    expect(backup).not.toHaveProperty('family_settings')

    const down = intercept(db.gateway, (_operation, table) =>
      table === 'relationships' ? 'fail' : undefined
    )
    expect(exportBackup(down)).rejects.toThrow('boom')
  })

  test.each([
    ['in one transaction', () => db, false],
    ['with settings written separately', () => stepByStep(), false],
    [
      'step by step on a database without the procedure',
      () => stepByStep(true),
      true
    ]
  ])('a restore brings everything back, %s', async (_name, source, legacy) => {
    const { parent } = await seed()
    const file = asFile(await exportBackup(db.gateway))
    const before = await stored()

    await personsRepository(db.gateway).update(parent, { full_name: 'Changed' })
    await personsRepository(db.gateway).create({
      full_name: 'Newcomer',
      gender: 'male'
    })
    await familySettingsRepository(db.gateway).update({ introduction: 'Bye' })

    expect(await restoreBackup(source(), file)).toEqual({
      imported: {
        persons: 2,
        relationships: 1,
        person_details_private: 1,
        custom_events: 0
      },
      legacy,
      extrasRestored: true
    })
    expect(await stored()).toEqual(before)
  })

  test('a divorce comes back from a restore and from an added file', async () => {
    const people = personsRepository(db.gateway)
    const a = (await people.create({ full_name: 'A', gender: 'male' }))!.id
    const b = (await people.create({ full_name: 'B', gender: 'female' }))!.id
    const links = relationshipsRepository(db.gateway)
    await links.create([
      {
        type: 'marriage',
        person_a: a,
        person_b: b,
        divorced: true,
        divorce_year: 1990
      }
    ])
    const file = asFile(await exportBackup(db.gateway))
    await links.removeAll()

    await restoreBackup(db, file)
    await appendImport(db, file)
    expect(
      (await links.list()).map((row) => [row.divorced, row.divorce_year])
    ).toEqual([
      [true, 1990],
      [true, 1990]
    ])
  })

  test('a file without settings leaves them alone', async () => {
    await seed()
    const file = asFile(await exportBackup(db.gateway))
    delete file.family_settings
    await familySettingsRepository(db.gateway).update({ introduction: 'Bye' })
    for (const source of [db, stepByStep()]) {
      const done = await restoreBackup(source, file)
      expect(done.extrasRestored).toBe(true)
      const now = await exportBackup(db.gateway)
      expect(now.family_settings?.introduction).toBe('Bye')
    }
  })

  test('a failed restore changes nothing', async () => {
    const { parent } = await seed()
    const file = asFile(await exportBackup(db.gateway))
    const before = await stored()
    // The link points to a member the file does not have.
    file.relationships[0].person_b = '99999999-9999-4999-8999-999999999999'
    expect(restoreBackup(db, file)).rejects.toBeInstanceOf(ConnectorError)
    expect(await stored()).toEqual(before)
    expect((await personsRepository(db.gateway).get(parent))?.full_name).toBe(
      'An'
    )
  })

  test('settings that were not written are reported, the tree stays restored', async () => {
    await seed()
    const file = asFile(await exportBackup(db.gateway))
    for (const verdict of ['fail', 'refuse'] as const) {
      const gateway = intercept(db.gateway, (op, name) =>
        op === 'update' && name === 'family_settings' ? verdict : undefined
      )
      const done = await restoreBackup(stepByStep(false, gateway), file)
      expect(done).toMatchObject({ legacy: false, extrasRestored: false })
      expect(done.imported.persons).toBe(2)
    }
  })

  test('the step-by-step restore says where it stopped', async () => {
    await seed()
    const file = asFile(await exportBackup(db.gateway))
    const failing = (operation: string, table: string) =>
      stepByStep(
        true,
        intercept(db.gateway, (op, name) =>
          op === operation && name === table ? 'fail' : undefined
        )
      )
    const failed = async (run: Promise<unknown>) =>
      run.then(
        () => null,
        (error: unknown) => error as LegacyRestoreError
      )

    const atDelete = await failed(
      restoreBackup(failing('remove', 'relationships'), file)
    )
    expect(atDelete).toBeInstanceOf(LegacyRestoreError)
    expect(atDelete).toMatchObject({
      step: 'delete',
      table: 'relationships',
      message: 'boom'
    })
    // Stopped before any member was deleted.
    expect(await personsRepository(db.gateway).list(['id'])).toHaveLength(2)

    const atInsert = await failed(
      restoreBackup(failing('insert', 'relationships'), file)
    )
    expect(atInsert).toMatchObject({
      step: 'insert',
      table: 'relationships',
      chunk: 1
    })
  })

  test('an appended file is added under new ids', async () => {
    const { parent, child } = await seed()
    const file = asFile(await exportBackup(db.gateway))
    expect(await appendImport(db, file)).toMatchObject({
      persons: 2,
      relationships: 1
    })
    const ids = (await personsRepository(db.gateway).list(['id'])).map(
      (row) => row.id
    )
    expect(ids).toHaveLength(4)
    expect(ids).toContain(parent)
    expect(ids).toContain(child)
    // No step-by-step fallback: nothing is added on a database without the procedure.
    expect(appendImport(stepByStep(true), file)).rejects.toMatchObject({
      code: 'missing_procedure'
    })
    expect(await personsRepository(db.gateway).list(['id'])).toHaveLength(4)
  })
})
