import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'

import { refreshSession } from '../../api/auth'
import { joinPair } from '../../api/pair'
import { EntryFoot, EntryShell, InviteNote } from '../../components/auth/EntryShell'
import { HangTag } from '../../components/fridge/HangTag'
import { Note } from '../../components/fridge/Note'
import { PressButton } from '../../components/fridge/PressButton'
import { Tape, TapeTitle } from '../../components/fridge/Tape'
import { googleEnabled } from '../../components/googleEnabled'
import { GoogleLoginButton } from '../../components/GoogleLoginButton'
import { getApiErrorMessage } from '../../shared/api/errors'
import { useAuthStore } from '../../store/authStore'

import { pairQueries } from './queries'

/**
 * The door an invite link opens: whoever sent it first, then what to do about it.
 *
 * The inviter's note is the centre of the screen, because the invite is what brings new
 * people in and the visitor should know at once who is calling. A visitor without an account
 * picks "Aceitar e criar conta", "Já tenho conta" or Google, and the code travels with them;
 * one already signed in accepts here.
 *
 * `?failed=1` is where sign-in sends a person whose join did not go through
 * (afterSignIn.ts), so the screen says so instead of leaving them alone on the dashboard.
 */
export function InvitePage() {
  const { t } = useTranslation()
  const { code: rawCode = '' } = useParams()
  const code = rawCode.trim().toUpperCase()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const accessToken = useAuthStore((s) => s.accessToken)
  const [joining, setJoining] = useState(false)
  const [joinError, setJoinError] = useState<string | null>(
    params.get('failed') ? t('auth.inviteJoinFailed') : null,
  )
  const [googleError, setGoogleError] = useState<string | null>(null)

  const preview = useQuery(pairQueries.invitePreview(code))
  const encoded = encodeURIComponent(code)

  async function accept() {
    setJoining(true)
    setJoinError(null)
    try {
      await joinPair(code)
    } catch (err) {
      setJoinError(getApiErrorMessage(err, t('auth.inviteJoinFailed')))
      setJoining(false)
      return
    }
    // The token carries the tenant id; until it is renewed it points at the solo space.
    await refreshSession().catch(() => undefined)
    void navigate('/dashboard')
  }

  if (preview.isPending) {
    return (
      <EntryShell>
        <p className="fr-entry-lead" role="status">
          {t('auth.inviteOpening')}
        </p>
      </EntryShell>
    )
  }

  if (preview.isError || preview.data.full) {
    const full = !preview.isError
    return (
      <EntryShell>
        <TapeTitle>
          <Tape>{full ? t('auth.inviteFullTitle') : t('auth.inviteNotFoundTitle')}</Tape>
        </TapeTitle>
        <Note>
          <p>
            {full
              ? t('auth.inviteFullText', { name: preview.data.inviterName })
              : t('auth.inviteNotFoundText')}
          </p>
        </Note>
        {accessToken ? (
          <EntryFoot>
            <Link to="/dashboard" className="fr-link">
              {t('auth.inviteNotNow')}
            </Link>
          </EntryFoot>
        ) : (
          <div className="fr-entry-tags">
            <HangTag to="/login" hint={t('auth.doorSignIn')} tilt={3}>
              {t('auth.doorHaveAccount')}
            </HangTag>
            <HangTag to="/register" hint={t('auth.doorCreate')} tilt={-3}>
              {t('auth.doorFirstTime')}
            </HangTag>
          </div>
        )}
      </EntryShell>
    )
  }

  const name = preview.data.inviterName

  return (
    <EntryShell penguin={false}>
      <TapeTitle>
        <Tape>{t('auth.inviteTitle', { name })}</Tape>
        <Tape>{t('auth.inviteCode', { code })}</Tape>
      </TapeTitle>
      <InviteNote name={name} tilt={-2} />
      {joinError && (
        <div className="fr-entry-pop">
          <Note tilt={1}>
            <p role="alert">{joinError}</p>
          </Note>
        </div>
      )}
      {accessToken ? (
        <EntryFoot>
          <PressButton onClick={() => void accept()} disabled={joining}>
            {joining ? t('auth.inviteAccepting') : t('auth.inviteAccept')}
          </PressButton>
          <Link to="/dashboard" className="fr-link">
            {t('auth.inviteNotNow')}
          </Link>
        </EntryFoot>
      ) : (
        <>
          <div className="fr-entry-tags">
            <HangTag to={`/register?invite=${encoded}`} tone="mine" tilt={-3}>
              {t('auth.inviteAcceptCreate')}
            </HangTag>
            <HangTag to={`/login?invite=${encoded}`} hint={t('auth.inviteSignInAccept')} tilt={3}>
              {t('auth.inviteHaveAccount')}
            </HangTag>
          </div>
          {googleEnabled() && (
            <EntryFoot>
              <GoogleLoginButton invite={code} onError={setGoogleError} />
              {googleError && (
                <Note tilt={1}>
                  <p role="alert">{googleError}</p>
                </Note>
              )}
            </EntryFoot>
          )}
        </>
      )}
    </EntryShell>
  )
}
