'use client'

import {
  NavMenu,
  NavMenuGroup,
  NavMenuItem
} from '@homielab/vui-react/nav-menu'
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@homielab/vui-react/popover'
import { ThemeToggle } from '@homielab/vui-react/theme-toggle'
import Link from 'next/link'
import { useState } from 'react'

import {
  ADMIN_LINKS,
  MENU_LINKS,
  type DashboardLink
} from '@/components/layout/dashboardLinks'
import LanguageSwitcher from '@/components/layout/LanguageSwitcher'
import type { LazyPopupProps } from '@/components/layout/LazyPopup'
import TextSizeControl from '@/components/ui/TextSizeControl'
import { useI18n } from '@/lib/i18n/useI18n'

import { LogoutMenuItem } from './LogoutButton'
import { useUser } from './UserProvider'

/** The panel of `HeaderMenu`, on the page once its button was pressed. */
export default function HeaderMenuPanel({
  isBar,
  trigger
}: { isBar: boolean } & LazyPopupProps) {
  const { isAdmin } = useUser()
  const { t } = useI18n()
  const [isOpen, setIsOpen] = useState(true)
  const close = () => setIsOpen(false)

  const link = ({ href, icon: Icon, labelKey }: DashboardLink) => (
    <NavMenuItem
      key={href}
      render={<Link href={href} onClick={close} />}
      icon={<Icon className='block size-4' />}>
      {t(labelKey)}
    </NavMenuItem>
  )

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger render={trigger} />
      <PopoverContent
        side={isBar ? 'top' : 'bottom'}
        align='end'
        collisionPadding={4}
        aria-label={t('menu')}
        className='max-h-(--available-height) w-64 overflow-y-auto p-1'>
        {/* Phones: the header has no room for these */}
        <div className='flex items-center gap-2 border-b border-line px-3 py-3 sm:hidden'>
          <LanguageSwitcher />
          <ThemeToggle
            data-size={undefined}
            toDarkLabel={t('themeToDark')}
            toLightLabel={t('themeToLight')}
          />
        </div>
        <div className='flex items-center justify-between gap-2 border-b border-line px-3 py-2'>
          <span className='text-sm text-ink'>{t('textSize')}</span>
          <TextSizeControl />
        </div>
        <NavMenu label={t('menu')} className='gap-1 pt-1'>
          <NavMenuGroup>{MENU_LINKS.map(link)}</NavMenuGroup>
          {isAdmin && (
            <NavMenuGroup title={t('admin')}>
              {ADMIN_LINKS.map(link)}
            </NavMenuGroup>
          )}
          {isAdmin && (
            <NavMenuGroup className='border-t border-line pt-1'>
              <LogoutMenuItem />
            </NavMenuGroup>
          )}
        </NavMenu>
      </PopoverContent>
    </Popover>
  )
}
