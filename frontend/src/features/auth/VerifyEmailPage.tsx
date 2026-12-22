import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useSearchParams } from 'react-router-dom'

import { useInviterName } from './entryHooks'

import { verifyEmail } from '@/api/auth'
import { EntryFoot, EntryShell } from '@/components/auth/EntryShell'
import { Note } from '@/components/fridge/Note'
import { Penguin } from '@/components/fridge/Penguin'
import { PressButton } from '@/components/fridge/PressButton'
import { Tape, TapeTitle } from '@/components/fridge/Tape'
import { peekPendingInvite } from '@/features/pair/pendingInvite'

/**
 * Where the activation link lands.
 *
 * Success leads to sign-in, not to the app: activating opens no session, and the old button to
 * /dashboard bounced the person straight to the login screen without saying why.
 */
export function VerifyEmailPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const token = params.get('token') ?? ''
  // Read once: whose invite waits for this person's first sign-in, if any.
  const [pending] = useState(peekPendingInvite)
  const inviter = useInviterName(pending)

  const verification = useQuery({
    queryKey: ['verify-email', token],
    queryFn: () => verifyEmail(token),
    // Without a token there is nothing to confirm, and an empty call would spend a
    // rate-limit attempt to get a 400 the screen can already give.
    enabled: !!token,
    retry: false,
    staleTime: Infinity,
  })

  const failed = !token || verification.isError

  if (failed) {
    return (
      <EntryShell>
        <TapeTitle>
          <Tape>{t('auth.verifyExpiredTitle')}</Tape>
        </TapeTitle>
        <Note>
          <p role="alert">{t('auth.verifyExpired')}</p>
        </Note>
        <EntryFoot>
          <PressButton onClick={() => void navigate('/login')}>{t('auth.goToLogin')}</PressButton>
        </EntryFoot>
      </EntryShell>
    )
  }

  if (verification.isPending) {
    return (
      <EntryShell>
        <p className="fr-entry-lead" role="status">
          {t('auth.verifying')}
        </p>
      </EntryShell>
    )
  }

  return (
    <EntryShell penguin={false}>
      <TapeTitle>
        <Tape tone="cheer">{t('auth.verifiedTitle')}</Tape>
      </TapeTitle>
      <div className="fr-entry-center">
        <Penguin size={120} />
      </div>
      <Note tilt={1}>
        <p>{inviter ? t('auth.verifiedInvite', { name: inviter }) : t('auth.verifiedReady')}</p>
      </Note>
      <EntryFoot>
        <PressButton onClick={() => void navigate('/login')}>{t('auth.signIn')}</PressButton>
      </EntryFoot>
    </EntryShell>
  )
}
