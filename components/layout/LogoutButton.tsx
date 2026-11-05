'use client'

import { LogOutIcon } from '@homielab/vui-react/icons'
import { NavMenuItem } from '@homielab/vui-react/nav-menu'
import { usePathname } from 'next/navigation'
import { useState } from 'react'

import { logout } from '@/app/actions/auth'
import { useI18n } from '@/lib/i18n/useI18n'
import { memberSearchCache } from '@/utils/memberSearchCache'
import { clearRecentMembers } from '@/utils/recentMembers'

export function LogoutMenuItem() {
  const pathname = usePathname()
  const { t } = useI18n()
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const logOut = async () => {
    setIsLoggingOut(true)
    setError(null)
    try {
      await logout()
      // The next account on this browser must not see this tree's names.
      memberSearchCache.clear()
      clearRecentMembers()
      // Drop the in-memory cache of private data along with the admin cookie.
      if (
        pathname === '/dashboard/members/edit' ||
        pathname === '/dashboard/members/new'
      ) {
        window.location.replace('/dashboard/members')
      } else if (
        pathname === '/dashboard/lineage' ||
        pathname === '/dashboard/data'
      ) {
        window.location.replace('/dashboard')
      } else {
        window.location.reload()
      }
    } catch (err) {
      console.error('Sign out failed:', err)
      setError(t('logoutFailed'))
      setIsLoggingOut(false)
    }
  }

  return (
    <>
      <NavMenuItem
        render={
          <button type='button' disabled={isLoggingOut} onClick={logOut} />
        }
        icon={<LogOutIcon className='block size-4' />}
        className='text-start'>
        {isLoggingOut ? t('processing') : t('logout')}
      </NavMenuItem>
      {error && <li role='alert'>{error}</li>}
    </>
  )
}
