import { SCHEMA, type Table, type TableName } from '@/core'
import type { FamilyData } from '@/lib/excel'

import { ConnectorError } from '../errors'
import { toSql } from '../local/convert'
import type { SqlDriver, SqlStatement } from '../local/driver'
import { createLocalGateway } from '../local/gateway'
import { migrate } from '../local/migrate'
import { createLocalProcedures } from '../local/procedures'
import { createLocalQueries } from '../local/queries'
import type { Gateway, Procedures, Queries } from '../types'

export type WorkbookMethod = keyof (Gateway & Queries & Procedures)

const tables = Object.keys(SCHEMA) as TableName[]

// The browser only supplies a named operation, never SQL or a permission level.
export function isWorkbookWrite(method: WorkbookMethod) {
  switch (method) {
    case 'select':
    case 'count':
    case 'linksOfPerson':
    case 'marriagesOf':
    case 'countChildLinks':
    case 'galleryPage':
      return false
    default:
      return true
  }
}

async function hydrate(driver: SqlDriver, data: FamilyData, admin: boolean) {
  await migrate(driver)
  // A snapshot may refer to rows loaded later in the batch.
  const statements: SqlStatement[] = [
    { sql: 'PRAGMA defer_foreign_keys = ON' },
    { sql: 'DELETE FROM family_settings' }
  ]
  for (const name of tables) {
    if (!admin && name === 'person_details_private') continue
    const table: Table = SCHEMA[name]
    const fields = Object.keys(table.columns)
    const sql = `INSERT INTO ${name} (${fields.join(',')}) VALUES (${fields.map(() => '?').join(',')})`
    for (const row of data[name] as Record<string, unknown>[]) {
      statements.push({
        sql,
        params: fields.map((field) =>
          toSql(field, table.columns[field], row[field])
        )
      })
    }
  }
  await driver.batch(statements)
}

export async function executeWorkbookMethod(
  driver: SqlDriver,
  data: FamilyData,
  admin: boolean,
  method: WorkbookMethod,
  args: unknown[]
) {
  const write = isWorkbookWrite(method)
  if (write && !admin) throw new ConnectorError('permission', 'Access denied')
  const gateway = createLocalGateway(driver)
  const operations = {
    ...gateway,
    ...createLocalQueries(driver),
    ...createLocalProcedures(driver)
  }
  if (
    typeof method !== 'string' ||
    !Object.hasOwn(operations, method) ||
    !Array.isArray(args)
  )
    throw new ConnectorError('invalid_query', 'Unknown workbook operation')
  if (
    Object.hasOwn(gateway, method) &&
    (typeof args[0] !== 'string' || !Object.hasOwn(SCHEMA, args[0]))
  )
    throw new ConnectorError('invalid_query', 'Unknown table')

  await hydrate(driver, data, admin)
  const run = operations[method] as (...input: unknown[]) => Promise<unknown>
  const value = await run(...args)
  if (write) {
    // Include cascades and every change made by a multi-table procedure.
    for (const table of tables) {
      Object.assign(data, { [table]: await gateway.select(table) })
    }
  }
  return value
}
