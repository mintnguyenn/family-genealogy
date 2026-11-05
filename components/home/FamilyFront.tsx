import { ArrowRightIcon } from '@homielab/vui-react/icons'
import { Lotus } from '@homielab/vui-react/lotus'
import { ThemeToggle } from '@homielab/vui-react/theme-toggle'
import { buttonProps, cx } from '@homielab/vui-react/vui'
import Link from 'next/link'

import LanguageSwitcher from '@/components/layout/LanguageSwitcher'

const actionLink = buttonProps({ size: 'lg' })

export interface FamilyFrontProps {
  siteName: string
  /** The one sentence under the name. */
  sentence: string
  actionLabel: string
  themeLabels: { toDark: string; toLight: string }
}

export default function FamilyFront({
  siteName,
  sentence,
  actionLabel,
  themeLabels
}: FamilyFrontProps) {
  // A long name in the largest size fills a phone's screen by itself
  const longName = siteName.length > 40
  return (
    <div className='flex min-h-dvh flex-col bg-canvas'>
      <div className='flex items-center justify-end gap-2 px-4 pt-4 sm:px-6 sm:pt-6'>
        <LanguageSwitcher />
        <ThemeToggle
          data-size={undefined}
          toDarkLabel={themeLabels.toDark}
          toLightLabel={themeLabels.toLight}
        />
      </div>

      <main className='flex flex-1 flex-col items-center justify-center gap-6 px-6 py-6 text-center'>
        {/* The one ornament: whole, above the name, with nothing on it */}
        <Lotus
          animate
          simple
          className='size-[min(11rem,24dvh)] shrink-0 text-primary'
        />
        <h1
          className={`enter max-w-3xl font-display font-semibold text-balance wrap-anywhere text-ink ${longName ? 'text-title sm:text-display' : 'text-display sm:text-display-xl'}`}>
          {siteName}
        </h1>
        <p
          className='enter max-w-md text-body-lg text-balance text-ink-muted'
          style={{ '--enter-order': 1 } as React.CSSProperties}>
          {sentence}
        </p>
        <Link
          href='/dashboard'
          {...actionLink}
          className={cx('enter mt-2', actionLink.className)}
          style={{ '--enter-order': 2 } as React.CSSProperties}>
          {actionLabel}
          <ArrowRightIcon className='size-5' aria-hidden='true' />
        </Link>
      </main>
    </div>
  )
}
