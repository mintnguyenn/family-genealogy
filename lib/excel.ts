import { randomUUID } from 'node:crypto'
import {
  access,
  readFile,
  rename,
  stat,
  unlink,
  utimes,
  writeFile
} from 'node:fs/promises'
import { basename, dirname, extname, join, resolve } from 'node:path'

import ExcelJS from 'exceljs'
import { lock } from 'proper-lockfile'

import {
  LOCAL_USER_ID,
  SCHEMA,
  type Column,
  type Row,
  type Table,
  type TableName
} from '@/core'
import { parseKinshipTerms } from '@/core/kinship/kinshipCustomTerms'
import { isValidSolarDate } from '@/core/lunar/lunarCalendar'
import { isUuid } from '@/core/uuid'
import { translate } from '@/lib/i18n/messages'
import { validateImportPayload } from '@/utils/backupPayload'

export type FamilyData = { [T in TableName]: Row<T>[] }

const tables = Object.keys(SCHEMA) as TableName[]

// The existing workbook uses "gallery" and one row per family setting.
function sheetName(table: TableName) {
  return table === 'gallery_items' ? 'gallery' : table
}

export function familyWorkbookPath() {
  return process.env.FAMILY_DATA_FILE || 'data/Family_Genealogy.xlsx'
}

export async function decodeWorkbook(buffer: Uint8Array) {
  const workbook = new ExcelJS.Workbook()
  await workbook.xlsx.load(buffer as unknown as ExcelJS.Buffer)
  return workbook
}

function cellValue(cell: ExcelJS.Cell) {
  const value = cell.value
  if (value instanceof Date) return value.toISOString().slice(0, 10)
  if (value && typeof value === 'object')
    return 'result' in value ? (value.result ?? null) : cell.text
  return value
}

function validateFamily(data: FamilyData) {
  const error = validateImportPayload(
    {
      persons: data.persons,
      relationships: data.relationships,
      custom_events: data.custom_events,
      person_details_private: data.person_details_private,
      gallery_item_persons: data.gallery_item_persons,
      family_settings: data.family_settings[0]
    },
    (key, values) => translate('vi', key, values),
    true
  )
  if (error) throw new Error(`Excel: ${error}`)

  for (const row of data.relationships) {
    if (
      (row.divorced && row.type !== 'marriage') ||
      (row.divorce_year != null &&
        (!row.divorced || row.divorce_year < 1 || row.divorce_year > 9999))
    )
      throw new Error('Excel: invalid divorce information.')
  }
  const galleryIds = new Set(data.gallery_items.map((item) => item.id))
  const personIds = new Set(data.persons.map((person) => person.id))
  const tagKeys = new Set<string>()
  for (const tag of data.gallery_item_persons) {
    const key = `${tag.gallery_item_id}:${tag.person_id}`
    if (
      !galleryIds.has(tag.gallery_item_id) ||
      !personIds.has(tag.person_id) ||
      tagKeys.has(key)
    )
      throw new Error(
        'Excel: gallery tags must link existing photos and members without duplicates.'
      )
    tagKeys.add(key)
  }
}

function sheetRows(
  workbook: ExcelJS.Workbook,
  name: string,
  required: string[],
  optional = false
): Record<string, unknown>[] {
  const sheet = workbook.getWorksheet(name)
  if (!sheet) {
    if (optional) return []
    throw new Error(`Excel: missing sheet "${name}".`)
  }
  const columns = (sheet.getRow(1).values as ExcelJS.CellValue[])
    .slice(1)
    .map((_, index) => sheet.getCell(1, index + 1).text.trim())
  const namedColumns = columns.filter(Boolean)
  if (new Set(namedColumns).size !== namedColumns.length)
    throw new Error(`Excel: duplicate column in sheet "${name}".`)
  for (const field of required) {
    if (!columns.includes(field))
      throw new Error(`Excel: missing column "${name}.${field}".`)
  }
  const records: Record<string, unknown>[] = []
  sheet.eachRow((row, index) => {
    if (index === 1) return
    const record = Object.fromEntries(
      columns.flatMap((column, columnIndex) =>
        column ? [[column, cellValue(row.getCell(columnIndex + 1))]] : []
      )
    )
    if (Object.values(record).some((value) => value !== null && value !== ''))
      records.push(record)
  })
  return records
}

function readSettings(workbook: ExcelJS.Workbook): Row<'family_settings'>[] {
  const settings = sheetRows(
    workbook,
    'family_settings',
    ['key', 'value'],
    true
  )
  const values = new Map<string, string>()
  for (const { key, value } of settings) {
    if (typeof key !== 'string' || !key.trim() || values.has(key))
      throw new Error('Excel: family_settings keys must be unique text values.')
    values.set(key, String(value ?? ''))
  }
  const terms = [...values].filter(([key]) => key.startsWith('term:'))
  return [
    {
      id: 1,
      introduction: values.get('introduction') ?? '',
      kinship_terms: parseKinshipTerms(
        Object.fromEntries(terms.map(([key, value]) => [key.slice(5), value]))
      )
    }
  ]
}

/** Read schema columns only. Extra workbook columns never enter the app. */
function fieldValue(
  value: unknown,
  column: Column,
  field: string,
  timestamp: string,
  location: string
): unknown {
  if (value == null || value === '') {
    if (column.nullable) return null
    const fallback = column.default
    switch (fallback?.kind) {
      case 'now':
        return timestamp
      case 'user':
        return LOCAL_USER_ID
      case 'value':
        return fallback.value
    }
  }
  switch (column.type) {
    case 'boolean':
      if (typeof value === 'boolean') return value
      if (typeof value === 'string' && /^(true|false)$/i.test(value))
        return value.toLowerCase() === 'true'
      throw new Error(`Excel: ${location} must be TRUE or FALSE.`)
    case 'integer':
      if (typeof value === 'string' && value.trim()) value = Number(value)
      if (Number.isSafeInteger(value)) return value
      break
    case 'uuid':
      if (typeof value === 'string' && isUuid(value)) return value.toLowerCase()
      // A legacy photo may have a display name here instead of an account id.
      if (field === 'created_by') return null
      break
    case 'text':
      if (
        typeof value === 'string' &&
        (!column.values || column.values.includes(value))
      )
        return value
      break
    case 'timestamp':
      if (typeof value === 'string' && !Number.isNaN(Date.parse(value)))
        return new Date(value).toISOString()
      break
    case 'date':
      if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
        const [year, month, day] = value.split('-').map(Number)
        if (isValidSolarDate(year, month, day)) return value
      }
      break
  }
  throw new Error(`Excel: invalid ${column.type} in ${location}.`)
}

export function parseFamilyWorkbook(
  workbook: ExcelJS.Workbook,
  timestamp: string
): FamilyData {
  const data = {} as FamilyData
  for (const table of tables) {
    if (table === 'family_settings') {
      data.family_settings = readSettings(workbook)
      continue
    }
    const name = sheetName(table)
    const schema: Table = SCHEMA[table]
    const columns = Object.entries(schema.columns)
    const required = columns
      .filter(
        ([field, column]) =>
          schema.primaryKey.includes(field) ||
          (!column.nullable && !column.default)
      )
      .map(([field]) => field)
    const rows = sheetRows(
      workbook,
      name,
      required,
      table !== 'persons' && table !== 'relationships'
    )
    const ids = new Set<string>()
    const records = rows.map((row, index) => {
      const record = Object.fromEntries(
        columns.map(([field, column]) => [
          field,
          fieldValue(
            row[field],
            column,
            field,
            timestamp,
            `${name} row ${index + 2}, ${field}`
          )
        ])
      )
      if (schema.primaryKey.length === 1) {
        const key = String(record[schema.primaryKey[0]])
        if (ids.has(key))
          throw new Error(`Excel: duplicate identifier in "${name}".`)
        ids.add(key)
      }
      return record
    })
    Object.assign(data, { [table]: records })
  }
  validateFamily(data)
  return data
}

/** Server-side only: the workbook is outside public/ and is never downloaded. */
export async function readFamilyWorkbook(filePath = familyWorkbookPath()) {
  if (extname(filePath).toLowerCase() !== '.xlsx')
    throw new Error('Family data must be an .xlsx file.')
  const [buffer, metadata] = await Promise.all([
    // Runtime configuration: personal workbooks stay outside the build.
    readFile(/* turbopackIgnore: true */ filePath),
    stat(/* turbopackIgnore: true */ filePath)
  ])
  return parseFamilyWorkbook(
    await decodeWorkbook(buffer),
    metadata.mtime.toISOString()
  )
}

function excelRows(
  data: FamilyData,
  table: TableName
): Record<string, ExcelJS.CellValue>[] {
  if (table === 'family_settings') {
    const settings = data.family_settings[0]
    if (!settings) return []
    const rows = Object.entries(parseKinshipTerms(settings.kinship_terms)).map(
      ([term, value]) => ({ key: 'term:' + term, value })
    )
    if (settings.introduction)
      rows.push({ key: 'introduction', value: settings.introduction })
    return rows
  }
  return data[table]
}

function syncSheet(
  workbook: ExcelJS.Workbook,
  table: TableName,
  data: FamilyData,
  before: FamilyData
) {
  const name = sheetName(table)
  const rows = excelRows(data, table)
  const keys: readonly string[] =
    table === 'family_settings' ? ['key'] : SCHEMA[table].primaryKey
  const rowKey = (row: Record<string, unknown>) =>
    keys.map((field) => String(row[field] ?? '')).join(':')
  const originalRows = new Map(
    excelRows(before, table).map((row) => [rowKey(row), row])
  )
  let sheet = workbook.getWorksheet(name)
  if (!sheet && !rows.length) return
  sheet ??= workbook.addWorksheet(name)
  const headers = Array.from({ length: sheet.columnCount }, (_, i) =>
    sheet!.getCell(1, i + 1).text.trim()
  )
  for (const record of rows) {
    const original = originalRows.get(rowKey(record))
    for (const [field, value] of Object.entries(record)) {
      if (
        !headers.includes(field) &&
        value != null &&
        (original?.[field] !== value || field.endsWith('_at'))
      ) {
        headers.push(field)
        sheet.getCell(1, headers.length).value = field
        sheet.getColumn(headers.length).width = field.endsWith('_at')
          ? 28
          : Math.max(16, field.length + 2)
        if (headers.length > 1)
          sheet.getCell(1, headers.length).style = {
            ...sheet.getCell(1, 1).style
          }
      }
    }
  }
  const keyColumns = keys.map((field) => headers.indexOf(field) + 1)
  const positions = new Map<string, number>()
  for (let i = 2; i <= sheet.rowCount; i++) {
    const values = keyColumns.map((column) =>
      String(cellValue(sheet.getCell(i, column)) ?? '')
    )
    if (values.every(Boolean)) {
      const id = values.join(':')
      positions.set(table === 'family_settings' ? id : id.toLowerCase(), i)
    }
  }
  const retained = new Set(rows.map(rowKey))
  for (const [id, position] of positions)
    if (originalRows.has(id) && !retained.has(id))
      sheet.getRow(position).values = []
  for (const record of rows) {
    const id = rowKey(record)
    const position = positions.get(id) ?? sheet.rowCount + 1
    const original = originalRows.get(id)
    for (const [field, value] of Object.entries(record)) {
      const column = headers.indexOf(field) + 1
      if (column === 0) continue
      const cell = sheet.getCell(position, column)
      // Keep untouched Excel cells (formulas, hyperlinks and manual formatting).
      // Persist timestamp defaults so an unrelated edit does not change the
      // next revision of a row from a workbook without those columns.
      if (
        original?.[field] === value &&
        !(field.endsWith('_at') && cell.value == null)
      )
        continue
      cell.value = value ?? null
    }
  }
}

async function checkExcelClosed(filePath: string) {
  try {
    await access(
      /* turbopackIgnore: true */ join(
        dirname(filePath),
        '~$' + basename(filePath)
      )
    )
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return
    throw error
  }
  throw new Error(
    'Hãy đóng file đang mở trong Microsoft Excel rồi lưu lại trên web.'
  )
}

/** All web writes share a cross-process lock and replace the file atomically. */
export async function updateFamilyWorkbook<T>(
  change: (data: FamilyData, timestamp: string) => T | Promise<T>,
  configuredPath = familyWorkbookPath()
): Promise<T> {
  const filePath = resolve(/* turbopackIgnore: true */ configuredPath)
  await checkExcelClosed(filePath)
  let compromised: Error | undefined
  const release = await lock(filePath, {
    retries: { retries: 8, minTimeout: 50, maxTimeout: 250 },
    onCompromised: (error) => {
      compromised = error
    }
  }).catch((error: NodeJS.ErrnoException) => {
    if (error.code === 'ELOCKED')
      throw new Error(
        'Dữ liệu đang được lưu ở phiên khác. Hãy thử lại sau ít giây.'
      )
    throw error
  })
  const temporary = filePath + '.' + randomUUID() + '.tmp'
  try {
    const original = await readFile(/* turbopackIgnore: true */ filePath)
    const metadata = await stat(/* turbopackIgnore: true */ filePath)
    const workbook = await decodeWorkbook(original)
    const before = parseFamilyWorkbook(workbook, metadata.mtime.toISOString())
    const data = structuredClone(before)
    const timestamp = new Date(
      Math.max(Date.now(), metadata.mtimeMs + 1)
    ).toISOString()
    const result = await change(data, timestamp)
    validateFamily(data)
    for (const table of tables) syncSheet(workbook, table, data, before)
    const output = await workbook.xlsx.writeBuffer()
    await writeFile(
      /* turbopackIgnore: true */ temporary,
      Buffer.from(output),
      { flag: 'wx' }
    )
    await utimes(
      /* turbopackIgnore: true */ temporary,
      new Date(timestamp),
      new Date(timestamp)
    )
    await checkExcelClosed(filePath)
    if (compromised) throw compromised
    const latest = await readFile(/* turbopackIgnore: true */ filePath)
    if (!latest.equals(original))
      throw new Error(
        'File Excel vừa được sửa ở nơi khác. Hãy tải lại trang rồi thử lại.'
      )
    await writeFile(/* turbopackIgnore: true */ filePath + '.bak', original)
    await rename(/* turbopackIgnore: true */ temporary, filePath)
    return result
  } catch (error) {
    if (
      ['EPERM', 'EACCES', 'EBUSY'].includes(
        (error as NodeJS.ErrnoException).code ?? ''
      )
    )
      throw new Error(
        'Không thể thay thế file Excel. Hãy đóng Excel và kiểm tra quyền Modify của thư mục dữ liệu.'
      )
    throw error
  } finally {
    await unlink(/* turbopackIgnore: true */ temporary).catch(
      (error: NodeJS.ErrnoException) => {
        if (error.code !== 'ENOENT')
          console.error('Could not remove temporary workbook:', error)
      }
    )
    await release().catch((error) =>
      console.error('Could not release workbook lock:', error)
    )
  }
}
