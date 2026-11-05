'use client'

import { Button } from '@homielab/vui-react/button'
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger
} from '@homielab/vui-react/dialog'
import { useState } from 'react'

import { login } from '@/app/actions/auth'
import { AuthField } from '@/components/auth/AuthFormParts'
import { useI18n } from '@/lib/i18n/useI18n'

export default function LoginModal() {
  const [open, setOpen] = useState(false)
  const { t } = useI18n()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<
    'loginInvalidCredentials' | 'loginFailed' | null
  >(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const onClose = () => {
    setPassword('')
    setError(null)
    setOpen(false)
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSubmitting) return
    setIsSubmitting(true)
    setError(null)
    try {
      const success = await login(username, password)
      if (!success) {
        setError('loginInvalidCredentials')
        return
      }
      // Setting the server cookie also refreshes permissions on this page.
      onClose()
    } catch {
      setError('loginFailed')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) setOpen(true)
        else if (!isSubmitting) onClose()
      }}>
      <DialogTrigger render={<Button>{t('login')}</Button>} />
      <DialogContent className='w-[calc(100%-2rem)] max-w-md'>
        <DialogTitle>{t('loginTitle')}</DialogTitle>
        <p className='mt-2 text-sm text-ink-muted'>{t('loginDescription')}</p>
        <form onSubmit={handleSubmit} className='mt-6 space-y-4'>
          <AuthField
            id='login-username'
            label={t('username')}
            type='text'
            autoComplete='username'
            required
            value={username}
            onChange={setUsername}
          />
          <AuthField
            id='login-password'
            label={t('password')}
            type='password'
            autoComplete='current-password'
            required
            value={password}
            onChange={setPassword}
          />
          {error && (
            <p role='alert' className='text-danger'>
              {t(error)}
            </p>
          )}
          <div className='flex justify-end gap-2'>
            <Button
              type='button'
              onClick={onClose}
              disabled={isSubmitting}
              variant='secondary'>
              {t('cancel')}
            </Button>
            <Button type='submit' loading={isSubmitting}>
              {isSubmitting ? t('loggingIn') : t('login')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
