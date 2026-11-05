'use client'

import { Button } from '@homielab/vui-react/button'
import { ChevronDownIcon, MenuIcon } from '@homielab/vui-react/icons'
import { Spinner } from '@homielab/vui-react/spinner'

import { BAR_ITEM_CLASS } from '@/components/layout/bottomBarItems'
import LazyPopup from '@/components/layout/LazyPopup'
import { headerMenuPanel } from '@/components/lazyParts'
import { useI18n } from '@/lib/i18n/useI18n'

export default function HeaderMenu({
  placement = 'header'
}: {
  placement?: 'header' | 'bar'
}) {
  const { t } = useI18n()
  const isBar = placement === 'bar'
  const label = t('menu')

  const barTrigger = (loading: boolean) => (
    <button type='button' className={BAR_ITEM_CLASS} aria-busy={loading}>
      {loading ? (
        <Spinner size='sm' className='size-5' />
      ) : (
        <MenuIcon className='size-5 shrink-0' aria-hidden='true' />
      )}
      <span className='max-w-full break-words'>{t('navMore')}</span>
    </button>
  )
  const headerTrigger = (loading: boolean) => (
    <Button variant='quiet' className='group/menu px-1.5' aria-label={label}>
      <MenuIcon className='size-5' aria-hidden='true' />
      {loading ? (
        <Spinner size='sm' className='size-4' />
      ) : (
        <ChevronDownIcon
          aria-hidden='true'
          className='size-4 text-ink-muted transition-transform duration-300 group-aria-expanded/menu:rotate-180'
        />
      )}
    </Button>
  )

  return (
    <LazyPopup
      part={headerMenuPanel}
      props={{ isBar }}
      popup='dialog'
      label={label}
      trigger={isBar ? barTrigger : headerTrigger}
    />
  )
}
