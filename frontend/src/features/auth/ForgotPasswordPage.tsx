import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { z } from 'zod'

import { forgotPassword } from '@/api/auth'
import { EntryFoot, EntryShell } from '@/components/auth/EntryShell'
import { LabelField } from '@/components/fridge/LabelField'
import { Note } from '@/components/fridge/Note'
import { PressButton } from '@/components/fridge/PressButton'
import { Tape, TapeTitle } from '@/components/fridge/Tape'
import { getStatus } from '@/shared/api/errors'

const schema = z.object({ email: z.string().trim().min(1).email() })
type ForgotForm = z.infer<typeof schema>

/**
 * Asking for a password reset link.
 *
 * The answer is the same whether or not the address has an account, for the same reason as
 * registration: the screen must not tell a stranger who is registered.
 */
export function ForgotPasswordPage() {
  const { t } = useTranslation()
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<ForgotForm>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: { email: '' },
  })

  async function onSubmit({ email }: ForgotForm) {
    setError(null)
    try {
      await forgotPassword(email)
      setSent(true)
    } catch (err) {
      setError(getStatus(err) === 429 ? t('auth.throttled') : t('auth.errorGeneric'))
    }
  }

  const submit = (e?: React.BaseSyntheticEvent) => void handleSubmit(onSubmit)(e)

  return (
    <EntryShell>
      <Link to="/login" className="fr-link fr-entry-back">
        {t('auth.backToLogin')}
      </Link>
      <TapeTitle>
        <Tape>{t('auth.forgotTitle')}</Tape>
      </TapeTitle>
      <form className="fr-entry-fields" noValidate onSubmit={submit}>
        <p className="fr-entry-lead">{t('auth.forgotText')}</p>
        <Controller
          control={control}
          name="email"
          render={({ field, fieldState }) => (
            <LabelField
              {...field}
              keepCase
              type="email"
              inputMode="email"
              label={t('auth.email')}
              autoComplete="email"
              spellCheck={false}
              error={fieldState.error && t('auth.invalidEmail')}
            />
          )}
        />
        {sent && (
          <div className="fr-entry-pop">
            <Note tilt={-1}>
              <p role="status">{t('auth.forgotSent')}</p>
            </Note>
          </div>
        )}
        {error && (
          <Note tilt={1}>
            <p role="alert">{error}</p>
          </Note>
        )}
        <EntryFoot>
          {sent ? (
            <>
              <PressButton disabled>{t('auth.forgotSentButton')}</PressButton>
              <button type="button" className="fr-link" onClick={() => submit()}>
                {t('auth.resend')}
              </button>
            </>
          ) : (
            <PressButton type="submit" disabled={isSubmitting}>
              {isSubmitting ? t('auth.sending') : t('auth.forgotSend')}
            </PressButton>
          )}
        </EntryFoot>
      </form>
    </EntryShell>
  )
}
