import { expect, test } from 'bun:test'
import ExcelJS from 'exceljs'

import { eq } from '@/connectors'
import { bunSqliteDriver } from '@/connectors/local/bunSqliteDriver'
import { parseFamilyWorkbook, type FamilyData } from '@/lib/excel'

import { executeWorkbookMethod, type WorkbookMethod } from './workbook'

const first = '11111111-1111-4111-8111-111111111111'
function family() {
  const book = new ExcelJS.Workbook()
  book.addWorksheet('persons').addRows([
    ['id', 'full_name', 'gender'],
    [first, 'First', 'male']
  ])
  book
    .addWorksheet('relationships')
    .addRow(['id', 'type', 'person_a', 'person_b'])
  book.addWorksheet('person_details_private').addRows([
    ['person_id', 'phone_number'],
    [first, '123']
  ])
  return parseFamilyWorkbook(book, '2026-01-01T00:00:00.000Z')
}

// Only the workbook survives between requests.
async function call(
  data: FamilyData,
  admin: boolean,
  method: WorkbookMethod,
  ...args: unknown[]
) {
  const driver = bunSqliteDriver()
  try {
    return await executeWorkbookMethod(driver, data, admin, method, args)
  } finally {
    driver.close()
  }
}

test('guests see the tree without private details or permission to write', async () => {
  const data = family()
  expect(await call(data, false, 'select', 'person_details_private')).toEqual(
    []
  )
  expect(await call(data, false, 'count', 'person_details_private')).toBe(0)
  await expect(
    call(data, false, 'remove', 'persons', [eq('id', first)])
  ).rejects.toMatchObject({ code: 'permission' })
  expect(
    await call(data, true, 'select', 'person_details_private')
  ).toMatchObject([{ person_id: first, phone_number: '123' }])
})

test('writes carry generated IDs, divorce and family settings into the next snapshot', async () => {
  const data = family()
  await call(data, true, 'insert', 'persons', [
    { full_name: 'Second', gender: 'female' }
  ])
  const second = data.persons.find((p) => p.id !== first)!
  expect(second.id).toBeTruthy()
  await call(data, true, 'update', 'persons', { full_name: 'Edited' }, [
    eq('id', second.id)
  ])
  await call(data, true, 'insert', 'relationships', [
    {
      type: 'marriage',
      person_a: first,
      person_b: second.id,
      divorced: true,
      divorce_year: 2020
    }
  ])
  const settings = { introduction: 'Family', kinship_terms: { Bố: 'Ba' } }
  await call(data, true, 'update', 'family_settings', settings, [eq('id', 1)])
  expect(await call(data, false, 'linksOfPerson', first)).toMatchObject([
    {
      divorced: true,
      divorce_year: 2020,
      person: { id: second.id, full_name: 'Edited' }
    }
  ])
  expect(await call(data, false, 'select', 'family_settings')).toEqual([
    { id: 1, ...settings }
  ])
  expect(data.person_details_private[0].phone_number).toBe('123')
})
