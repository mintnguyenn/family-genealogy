'use client'

import { useMemo, type ReactNode } from 'react'

import { runWorkbook } from '@/app/actions/workbook'
import { ConnectorProvider } from '@/lib/data/ConnectorProvider'

import { ConnectorError } from '../errors'
import type { Connector, Gateway, Procedures, Queries } from '../types'
import { excelFiles } from './files'
import type { WorkbookMethod } from './workbook'

function remote<K extends WorkbookMethod>(method: K) {
  return (async (...args: unknown[]) => {
    const response = await runWorkbook(method, args)
    if (!response.ok)
      throw new ConnectorError(response.code, response.message, {
        rule: response.rule
      })
    return response.result
  }) as (Gateway & Queries & Procedures)[K]
}

function excelConnector(): Connector {
  return {
    gateway: {
      select: remote('select'),
      count: remote('count'),
      insert: remote('insert'),
      update: remote('update'),
      remove: remote('remove'),
      upsert: remote('upsert')
    },
    queries: {
      linksOfPerson: remote('linksOfPerson'),
      marriagesOf: remote('marriagesOf'),
      countChildLinks: remote('countChildLinks'),
      galleryPage: remote('galleryPage')
    },
    procedures: {
      updateGenerations: remote('updateGenerations'),
      restoreBackup: remote('restoreBackup'),
      appendImport: remote('appendImport'),
      mergePersons: remote('mergePersons')
    },
    files: excelFiles
  }
}

export function ExcelConnectorProvider({ children }: { children: ReactNode }) {
  const connector = useMemo(() => excelConnector(), [])
  return <ConnectorProvider connector={connector}>{children}</ConnectorProvider>
}
