import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { z } from 'zod'

import { joinInviteAfterSignIn } from './afterSignIn'
import { clock, useInviterName, useSecondsLeft } from './entryHooks'

import { resendVerification } from '@/api/auth'
import { AcceptingInvite, EntryFoot, EntryShell, EntrySwitch } from '@/components/auth/EntryShell'
import { LabelField } from '@/components/fridge/LabelField'
import { Note } from '@/components/fridge/Note'
import { PressButton } from '@/components/fridge/PressButton'
import { Sticker } from '@/components/fridge/Sticker'
import { Tape, TapeTitle } from '@/components/fridge/Tape'
import { takePendingInvite } from '@/features/pair/pendingInvite'
import { useAuth } from '@/hooks/useAuth'
import { getApiErrorMessage, getRetryAfterSeconds, getStatus } from '@/shared/api/errors'

const schema = z.object({
  email: z.string().trim().min(1).email(),
  password: z.string().min(1),
})

type LoginForm = z.infer<typeof schema>

/** What went wrong on the last attempt, each with its own note. */
type Problem =
  | { kind: 'unverified'; email: string }
  | { kind: 'throttled'; until: number }
  | { kind: 'message'; text: string }

/**
 * Signing in with e-mail and password.
 *
 * Three failures get their own answer instead of one generic line: a wrong password, an
 * address that was never activated (403, with the link one tap away), and too many attempts
 * (429, with the wait the server asked for counted down on the button).
 *
 * The invite comes from `?invite=` (the invite door) or, after activating a new account, from
 * the code kept at registration for this address.
 */
export function LoginPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()
  const [params] = useSearchParams()
  const invite = params.get('invite')?.trim().toUpperCase() || null
  const inviter = useInviterName(invite)
  const [problem, setProblem] = useState<Problem | null>(null)
  const waiting = useSecondsLeft(problem?.kind === 'throttled' ? problem.until : null)

  // The address typed on the "Olha o seu e-mail" screen, so it is not typed twice.
  const arrivedWith = (location.state as { email?: string } | null)?.email ?? ''

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: { email: arrivedWith, password: '' },
  })

  async function onSubmit(values: LoginForm) {
    setProblem(null)
    try {
      await login(values)
    } catch (err) {
      const status = getStatus(err)
      if (status === 403) setProblem({ kind: 'unverified', email: values.email })
      else if (status === 429) {
        const seconds = getRetryAfterSeconds(err) ?? 60
        setProblem({ kind: 'throttled', until: Date.now() + seconds * 1000 })
      } else if (status === 401) setProblem({ kind: 'message', text: t('auth.errorLogin') })
      else setProblem({ kind: 'message', text: getApiErrorMessage(err, t('auth.errorGeneric')) })
      return
    }
    const code = invite ?? takePendingInvite(values.email)
    void navigate(await joinInviteAfterSignIn(code))
  }

  async function resend(email: string) {
    try {
      await resendVerification(email)
      toast(t('auth.resent'))
    } catch (err) {
      toast.error(getStatus(err) === 429 ? t('auth.throttled') : t('auth.errorGeneric'))
    }
  }

  const withInvite = invite ? `?invite=${encodeURIComponent(invite)}` : ''
  const blocked = problem?.kind === 'throttled' && waiting > 0

  return (
    <EntryShell inviterName={inviter}>
      <Link
        to={invite ? `/invite/${encodeURIComponent(invite)}` : '/start'}
        className="fr-link fr-entry-back"
      >
        {t('auth.back')}
      </Link>
      <TapeTitle>
        <Tape>{t('auth.loginTitle')}</Tape>
      </TapeTitle>
      {invite && (
        <AcceptingInvite
          name={inviter}
          rest={inviter ? t('auth.loginInviteRest', { name: inviter }) : undefined}
        />
      )}
      <form className="fr-entry-fields" noValidate onSubmit={(e) => void handleSubmit(onSubmit)(e)}>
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
              autoComplete="current-password"
              error={fieldState.error && t('auth.passwordRequired')}
            />
          )}
        />
        <Link to="/forgot-password" className="fr-link fr-entry-end">
          {t('auth.forgot')}
        </Link>
        {problem?.kind === 'unverified' && (
          <div className="fr-entry-pop">
            <Note tilt={1}>
              <p role="alert">{t('auth.unverified')}</p>
              <Sticker onClick={() => void resend(problem.email)}>{t('auth.sendLink')}</Sticker>
            </Note>
          </div>
        )}
        {problem?.kind === 'throttled' && (
          <div className="fr-entry-pop">
            <Note tilt={-1}>
              <p role="alert">{t('auth.throttled')}</p>
            </Note>
          </div>
        )}
        {problem?.kind === 'message' && (
          <div className="fr-entry-pop">
            <Note tilt={-1}>
              <p role="alert">{problem.text}</p>
            </Note>
          </div>
        )}
        <EntryFoot>
          <PressButton type="submit" disabled={isSubmitting || blocked}>
            {blocked
              ? t('auth.retryIn', { time: clock(waiting) })
              : isSubmitting
                ? t('auth.signingIn')
                : t('auth.signIn')}
          </PressButton>
          <EntrySwitch
            question={t('auth.firstTime')}
            to={`/register${withInvite}`}
            link={t('auth.createLink')}
          />
        </EntryFoot>
      </form>
    </EntryShell>
  )
}
