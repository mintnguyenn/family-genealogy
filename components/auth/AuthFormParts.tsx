'use client'

import { Button } from '@homielab/vui-react/button'
import { EyeIcon, EyeOffIcon } from '@homielab/vui-react/icons'
import { Input } from '@homielab/vui-react/input'
import { cx } from '@homielab/vui-react/vui'
import { ReactNode, useState } from 'react'

import { useI18n } from '@/lib/i18n/useI18n'

/** A labelled field; a password field gets a button that shows what was typed. */
export function AuthField({
  id,
  label,
  icon,
  type,
  autoComplete,
  required,
  placeholder,
  value,
  onChange
}: {
  id: string
  label: string
  icon?: ReactNode
  type: string
  autoComplete?: string
  required?: boolean
  placeholder?: string
  value: string
  onChange: (value: string) => void
}) {
  const { t } = useI18n()
  const [shown, setShown] = useState(false)
  const isPassword = type === 'password'
  const toggleLabel = t(shown ? 'hidePassword' : 'showPassword')
  return (
    <div className='group grid grid-cols-1 gap-y-1'>
      {icon && (
        <span
          aria-hidden='true'
          className='pointer-events-none z-10 col-start-1 row-start-2 ml-3.5 size-5 self-center text-ink-muted group-focus-within:text-primary'>
          {icon}
        </span>
      )}
      <Input
        id={id}
        name={id}
        label={label}
        type={isPassword && shown ? 'text' : type}
        autoComplete={autoComplete}
        // A username is typed as it is: no capital first letter, no spelling fixes.
        autoCapitalize={autoComplete === 'username' ? 'none' : undefined}
        spellCheck={autoComplete === 'username' ? false : undefined}
        required={required}
        size='lg'
        className={cx(
          'row-start-2',
          Boolean(icon) && 'pl-11',
          isPassword && 'pr-12'
        )}
        fieldClassName='contents *:col-start-1'
        // Shown as text, a password must not be corrected or capitalised.
        {...(isPassword && {
          autoCapitalize: 'none',
          autoCorrect: 'off',
          spellCheck: false
        })}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {isPassword && (
        <Button
          type='button'
          variant='quiet'
          icon={
            shown ? (
              <EyeOffIcon className='block size-5' />
            ) : (
              <EyeIcon className='block size-5' />
            )
          }
          onClick={() => setShown(!shown)}
          aria-label={toggleLabel}
          title={toggleLabel}
          aria-controls={id}
          className='z-10 col-start-1 row-start-2 mr-1 self-center justify-self-end'
        />
      )}
    </div>
  )
}
