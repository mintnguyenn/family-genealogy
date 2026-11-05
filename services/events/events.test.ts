import { afterEach, beforeEach, describe, expect, test } from 'bun:test'

import {
  intercept,
  openSqlite,
  type TestConnector
} from '@/connectors/testing/sqlite'
import { MAX_NAME, MAX_NOTE, TextTooLongError } from '@/core/members/limits'
import { customEventsRepository, personsRepository } from '@/repositories'
import { hasEventDate } from '@/utils/eventPersons'

import {
  CustomEventNotAllowedError,
  deleteCustomEvent,
  loadEventSources,
  saveCustomEvent,
  type CustomEventPayload
} from '.'

const payload: CustomEventPayload = {
  name: 'Họp mặt',
  event_date: '2026-12-01',
  location: null,
  content: null
}

let db: TestConnector
const events = () => customEventsRepository(db.gateway)
const refused = () =>
  intercept(db.gateway, (operation) =>
    operation === 'update' || operation === 'remove' ? 'refuse' : undefined
  )

beforeEach(async () => {
  db = await openSqlite()
})
afterEach(() => db.close())

describe('saveCustomEvent', () => {
  const tooLong: [string, Partial<CustomEventPayload>, string, number][] = [
    ['name', { name: 'a'.repeat(MAX_NAME + 1) }, 'eventName', MAX_NAME],
    ['location', { location: 'b'.repeat(MAX_NOTE + 1) }, 'location', MAX_NOTE],
    ['content', { content: 'c'.repeat(MAX_NOTE + 1) }, 'details', MAX_NOTE]
  ]
  for (const [field, change, label, max] of tooLong) {
    test(`${field} over the backup limit is refused and nothing is saved`, async () => {
      const error = await saveCustomEvent(db.gateway, {
        ...payload,
        ...change
      }).catch((e: unknown) => e)
      expect(error).toBeInstanceOf(TextTooLongError)
      expect(error).toMatchObject({ label, max })
      expect(await events().list()).toEqual([])
    })
  }

  test('adds an event; without a recurrence it happens once', async () => {
    await saveCustomEvent(db.gateway, payload)
    await saveCustomEvent(db.gateway, {
      ...payload,
      name: 'Giỗ tổ',
      recurrence: 'yearly_lunar'
    })
    const stored = await events().list()
    expect(stored.map((e) => [e.name, e.recurrence]).sort()).toEqual([
      ['Giỗ tổ', 'yearly_lunar'],
      ['Họp mặt', 'none']
    ])
  })

  test('changes the event with the given id only', async () => {
    await saveCustomEvent(db.gateway, payload)
    await saveCustomEvent(db.gateway, { ...payload, name: 'Khác' })
    const target = (await events().list()).find((e) => e.name === 'Khác')!
    await saveCustomEvent(
      db.gateway,
      { ...payload, name: 'Tất niên', location: 'Nhà văn hóa' },
      target.id
    )
    const stored = await events().list()
    expect(stored.map((e) => e.name).sort()).toEqual(['Họp mặt', 'Tất niên'])
    expect(stored.find((e) => e.id === target.id)?.location).toBe('Nhà văn hóa')
  })

  test('a change that touches no row is an error', async () => {
    await saveCustomEvent(db.gateway, payload)
    const [event] = await events().list()
    await expect(
      saveCustomEvent(refused(), { ...payload, name: 'Khác' }, event.id)
    ).rejects.toBeInstanceOf(CustomEventNotAllowedError)
    await expect(
      saveCustomEvent(db.gateway, payload, crypto.randomUUID())
    ).rejects.toBeInstanceOf(CustomEventNotAllowedError)
    expect((await events().list()).map((e) => e.name)).toEqual(['Họp mặt'])
  })

  test('a failing data source is rethrown', async () => {
    const failing = intercept(db.gateway, () => 'fail')
    await expect(saveCustomEvent(failing, payload)).rejects.toMatchObject({
      message: 'boom'
    })
    await expect(saveCustomEvent(failing, payload, 'e1')).rejects.toMatchObject(
      { message: 'boom' }
    )
  })
})

describe('deleteCustomEvent', () => {
  test('removes the event', async () => {
    await saveCustomEvent(db.gateway, payload)
    const [event] = await events().list()
    await deleteCustomEvent(db.gateway, event.id)
    expect(await events().list()).toEqual([])
  })

  test('no row deleted is an error and the event stays', async () => {
    await saveCustomEvent(db.gateway, payload)
    const [event] = await events().list()
    await expect(deleteCustomEvent(refused(), event.id)).rejects.toBeInstanceOf(
      CustomEventNotAllowedError
    )
    expect(await events().list()).toHaveLength(1)
  })
})

describe('loadEventSources', () => {
  const people = [
    { full_name: 'none' },
    { full_name: 'year-only', birth_year: 1950 },
    { full_name: 'birth-month-only', birth_month: 3 },
    { full_name: 'birthday', birth_year: 1980, birth_month: 3, birth_day: 12 },
    {
      full_name: 'solar-death',
      is_deceased: true,
      death_year: 2001,
      death_month: 5,
      death_day: 20
    },
    {
      full_name: 'lunar-only-death',
      is_deceased: true,
      death_lunar_year: 1999,
      death_lunar_month: 2,
      death_lunar_day: 15
    },
    { full_name: 'lunar-day-only', is_deceased: true, death_lunar_day: 15 },
    { full_name: 'deceased-no-date', is_deceased: true, death_year: 1990 }
  ]

  test('loads family events and only members with event dates', async () => {
    const persons = personsRepository(db.gateway)
    for (const row of people) await persons.create({ gender: 'male', ...row })
    await saveCustomEvent(db.gateway, payload)

    const sources = await loadEventSources(db.gateway)
    const everyone = await persons.list()
    expect(sources.persons.map((p) => p.full_name).sort()).toEqual(
      everyone
        .filter(hasEventDate)
        .map((p) => p.full_name)
        .sort()
    )
    expect(sources.persons.length).toBeGreaterThan(0)
    expect(sources.persons.length).toBeLessThan(everyone.length)
    expect(sources.customEvents.map((e) => e.name)).toEqual(['Họp mặt'])
  })

  test('members or events that cannot be read reject', async () => {
    await expect(
      loadEventSources(
        intercept(db.gateway, (_operation, table) =>
          table === 'custom_events' ? 'fail' : undefined
        )
      )
    ).rejects.toMatchObject({ message: 'boom' })
  })
})
