import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { z } from 'zod'

import { PASSWORD_MAX, PASSWORD_MIN } from './password'
import { PasswordHint } from './PasswordHint'

import { resetPassword } from '@/api/auth'
import { EntryFoot, EntryShell } from '@/components/auth/EntryShell'
import { LabelField } from '@/components/fridge/LabelField'
import { Note } from '@/components/fridge/Note'
import { PressButton } from '@/components/fridge/PressButton'
import { Tape, TapeTitle } from '@/components/fridge/Tape'
import { getStatus } from '@/shared/api/errors'

const schema = z
  .object({
    password: z.string().min(PASSWORD_MIN).max(PASSWORD_MAX),
    repeat: z.string(),
  })
  .refine((v) => v.password === v.repeat, { path: ['repeat'] })

type ResetForm = z.infer<typeof schema>

/**
 * Choosing a new password from the e-mailed link.
 *
 * A link that is missing its token, expired or already used (the server answers 401 for the
 * last two) leads to the same screen, which offers a fresh link: there is nothing else the
 * person can do with it.
 */
export function ResetPasswordPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const token = params.get('token')
  const [expired, setExpired] = useState(!token)
  const [error, setError] = useState<string | null>(null)
  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<ResetForm>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: { password: '', repeat: '' },
  })
  const password = useWatch({ control, name: 'password' })

  async function onSubmit({ password: newPassword }: ResetForm) {
    if (!token) return
    setError(null)
    try {
      await resetPassword(token, newPassword)
    } catch (err) {
      const status = getStatus(err)
      if (status === 401) setExpired(true)
      else setError(status === 429 ? t('auth.throttled') : t('auth.errorGeneric'))
      return
    }
    // Straight to sign-in with a toast, rather than a success screen and a timer that kept
    // running if the person left first.
    toast.success(t('auth.resetDone'))
    void navigate('/login')
  }

  if (expired) {
    return (
      <EntryShell>
        <TapeTitle>
          <Tape>{t('auth.resetTitle')}</Tape>
        </TapeTitle>
        <Note>
          <p role="alert">{t('auth.resetExpired')}</p>
        </Note>
        <EntryFoot>
          <PressButton onClick={() => void navigate('/forgot-password')}>
            {t('auth.askAnother')}
          </PressButton>
        </EntryFoot>
      </EntryShell>
    )
  }

  return (
    <EntryShell>
      <TapeTitle>
        <Tape>{t('auth.resetTitle')}</Tape>
      </TapeTitle>
      <form className="fr-entry-fields" noValidate onSubmit={(e) => void handleSubmit(onSubmit)(e)}>
        <p className="fr-entry-lead">{t('auth.resetText')}</p>
        <Controller
          control={control}
          name="password"
          render={({ field, fieldState }) => (
            <LabelField
              {...field}
              keepCase
              type="password"
              label={t('auth.password')}
              autoComplete="new-password"
              maxLength={PASSWORD_MAX}
              error={fieldState.error && t('auth.passwordTooShort')}
            />
          )}
        />
        <Controller
          control={control}
          name="repeat"
          render={({ field, fieldState }) => (
            <LabelField
              {...field}
              keepCase
              type="password"
              label={t('auth.repeat')}
              autoComplete="new-password"
              maxLength={PASSWORD_MAX}
              error={fieldState.error && t('auth.mismatch')}
            />
          )}
        />
        <PasswordHint password={password} />
        {error && (
          <Note tilt={1}>
            <p role="alert">{error}</p>
          </Note>
        )}
        <EntryFoot>
          <PressButton type="submit" disabled={isSubmitting}>
            {isSubmitting ? t('auth.saving') : t('auth.resetSave')}
          </PressButton>
        </EntryFoot>
      </form>
    </EntryShell>
  )
}
