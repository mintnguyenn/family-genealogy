'use server'

import { ConnectorError } from '@/connectors'
import { openSnapshot } from '@/connectors/excel/nodeSnapshot'
import {
  executeWorkbookMethod,
  isWorkbookWrite,
  type WorkbookMethod
} from '@/connectors/excel/workbook'
import { getIsAdmin } from '@/lib/auth'
import {
  readFamilyWorkbook,
  updateFamilyWorkbook,
  type FamilyData
} from '@/lib/excel'

export async function runWorkbook(method: WorkbookMethod, args: unknown[]) {
  const admin = await getIsAdmin()
  const write = isWorkbookWrite(method)
  const run = async (data: FamilyData) => {
    const db = openSnapshot()
    try {
      return await executeWorkbookMethod(db, data, admin, method, args)
    } finally {
      db.close()
    }
  }

  try {
    if (write && !admin) throw new ConnectorError('permission', 'Access denied')
    const result = write
      ? await updateFamilyWorkbook(run)
      : await run(await readFamilyWorkbook())
    return { ok: true, result } as const
  } catch (error) {
    const { code, message, rule } =
      error instanceof ConnectorError
        ? error
        : new ConnectorError(
            'unknown',
            admin && error instanceof Error
              ? error.message
              : 'Cannot access workbook'
          )
    return { ok: false, code, message, rule } as const
  }
}
