import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { z } from 'zod'

import { useInviterName } from './entryHooks'
import { PASSWORD_MAX, PASSWORD_MIN } from './password'
import { PasswordHint } from './PasswordHint'

import { resendVerification } from '@/api/auth'
import { AcceptingInvite, EntryFoot, EntryShell, EntrySwitch } from '@/components/auth/EntryShell'
import { HangTag } from '@/components/fridge/HangTag'
import { LabelField } from '@/components/fridge/LabelField'
import { Note } from '@/components/fridge/Note'
import { PressButton } from '@/components/fridge/PressButton'
import { Tape, TapeTitle } from '@/components/fridge/Tape'
import { savePendingInvite } from '@/features/pair/pendingInvite'
import { useAuth } from '@/hooks/useAuth'
import { getApiErrorMessage, getStatus } from '@/shared/api/errors'

/**
 * Mirrors the backend's RegisterRequest, so a person is told here rather than after a round
 * trip. The server validates regardless; this schema is about the message, not the guarantee.
 */
const schema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().min(1).email(),
  password: z.string().min(PASSWORD_MIN).max(PASSWORD_MAX),
})

type RegisterForm = z.infer<typeof schema>

/**
 * Creating an account, and then "Olha o seu e-mail".
 *
 * No session comes out of it: the account is created unverified and the e-mailed link
 * activates it, which is what lets registration answer the same way for an address that
 * already has an account. The difference happens in the inbox, which only the owner reads.
 *
 * With `?invite=`, the code is kept for the first sign-in (pendingInvite.ts), and the screen
 * says whose invite is being accepted.
 */
export function RegisterPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { register: createAccount } = useAuth()
  const [params] = useSearchParams()
  const invite = params.get('invite')?.trim().toUpperCase() || null
  const inviter = useInviterName(invite)
  const [error, setError] = useState<string | null>(null)
  // The address the e-mail went to, or null while the form is open.
  const [sentTo, setSentTo] = useState<string | null>(null)

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<RegisterForm>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: { name: '', email: '', password: '' },
  })
  // useWatch rather than watch: the React Compiler cannot see through watch's closure.
  const password = useWatch({ control, name: 'password' })

  async function onSubmit(values: RegisterForm) {
    setError(null)
    try {
      await createAccount(values)
      if (invite) savePendingInvite(invite, values.email)
      setSentTo(values.email.trim())
    } catch (err) {
      setError(getApiErrorMessage(err, t('auth.errorGeneric')))
    }
  }

  async function resend() {
    if (!sentTo) return
    try {
      await resendVerification(sentTo)
      toast(t('auth.resent'))
    } catch (err) {
      toast.error(getStatus(err) === 429 ? t('auth.throttled') : t('auth.errorGeneric'))
    }
  }

  const withInvite = invite ? `?invite=${encodeURIComponent(invite)}` : ''

  if (sentTo) {
    return (
      <EntryShell inviterName={inviter}>
        <TapeTitle>
          <Tape>{t('auth.checkTitle')}</Tape>
        </TapeTitle>
        <Note signature={t('auth.checkValid')} tilt={-1}>
          <p>
            {t('auth.checkSentTo')} <b>{sentTo}</b>.
            {invite && inviter && <> {t('auth.checkInvite', { name: inviter })}</>}
          </p>
        </Note>
        <p className="fr-entry-hint">{t('auth.checkHint')}</p>
        <div className="fr-entry-tags">
          <HangTag onClick={() => void resend()} tilt={3}>
            {t('auth.resend')}
          </HangTag>
          <HangTag onClick={() => setSentTo(null)} tilt={-3}>
            {t('auth.fixEmail')}
          </HangTag>
        </div>
        <EntryFoot>
          <PressButton
            onClick={() => void navigate(`/login${withInvite}`, { state: { email: sentTo } })}
          >
            {t('auth.activatedSignIn')}
          </PressButton>
        </EntryFoot>
      </EntryShell>
    )
  }

  return (
    <EntryShell inviterName={inviter}>
      <Link
        to={invite ? `/invite/${encodeURIComponent(invite)}` : '/start'}
        className="fr-link fr-entry-back"
      >
        {t('auth.back')}
      </Link>
      <TapeTitle>
        <Tape>{t('auth.registerTitle')}</Tape>
        <Tape>{t('auth.registerSub')}</Tape>
      </TapeTitle>
      {invite && (
        <AcceptingInvite
          name={inviter}
          rest={inviter ? t('auth.registerInviteRest', { name: inviter }) : undefined}
        />
      )}
      <form className="fr-entry-fields" noValidate onSubmit={(e) => void handleSubmit(onSubmit)(e)}>
        <Controller
          control={control}
          name="name"
          render={({ field, fieldState }) => (
            <LabelField
              {...field}
              label={t('auth.name')}
              placeholder={t('auth.nameHint')}
              autoComplete="name"
              maxLength={100}
              error={fieldState.error && t('auth.nameRequired')}
            />
          )}
        />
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
        <PasswordHint password={password} />
        {error && (
          <Note tilt={1}>
            <p role="alert">{error}</p>
          </Note>
        )}
        <EntryFoot>
          <PressButton type="submit" disabled={isSubmitting}>
            {isSubmitting ? t('auth.creating') : t('auth.createAccount')}
          </PressButton>
          <EntrySwitch
            question={t('auth.haveAccount')}
            to={`/login${withInvite}`}
            link={t('auth.signInLink')}
          />
        </EntryFoot>
      </form>
    </EntryShell>
  )
}
