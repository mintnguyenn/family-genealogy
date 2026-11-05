import type { ReactNode } from 'react'

import config from '@/app/config'
import DashboardFrame from '@/components/layout/DashboardFrame'
import { ExcelConnectorProvider } from '@/connectors/excel/ExcelConnectorProvider'
import { LOCAL_USER_ID } from '@/core'
import { getIsAdmin } from '@/lib/auth'
import { AppConfigProvider } from '@/lib/data/AppConfigProvider'
import { getServerLocale } from '@/lib/i18n/server'

export default async function DashboardLayout({
  children
}: {
  children: ReactNode
}) {
  const [locale, isAdmin] = await Promise.all([getServerLocale(), getIsAdmin()])
  const loginEnabled = Boolean(
    process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD
  )
  return (
    <AppConfigProvider
      value={{
        siteName: config.siteName,
        shortName: config.shortName,
        locale,
        session: {
          userId: isAdmin ? LOCAL_USER_ID : 'guest',
          isAdmin,
          isEditor: isAdmin,
          isGuest: !isAdmin
        }
      }}>
      <ExcelConnectorProvider key={isAdmin ? 'admin' : 'guest'}>
        <DashboardFrame loginEnabled={loginEnabled}>{children}</DashboardFrame>
      </ExcelConnectorProvider>
    </AppConfigProvider>
  )
}
