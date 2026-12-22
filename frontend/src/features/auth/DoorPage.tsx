import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { EntryFoot, EntryShell } from '@/components/auth/EntryShell'
import { HangTag } from '@/components/fridge/HangTag'
import { Note } from '@/components/fridge/Note'
import { Penguin } from '@/components/fridge/Penguin'
import { Tape, TapeTitle } from '@/components/fridge/Tape'
import { googleEnabled } from '@/components/googleEnabled'
import { GoogleLoginButton } from '@/components/GoogleLoginButton'

/**
 * The entry door, /start: choose first, then fill in.
 *
 * Two hang tags, "Já tenho conta" and "Primeira vez", and Google underneath, which serves both
 * (it creates the account when there is none). Chosen in December 2026 over a door that showed
 * both forms at once: one more tap for everybody, in exchange for a screen with a single
 * question on it.
 */
export function DoorPage() {
  const { t } = useTranslation()
  const [error, setError] = useState<string | null>(null)
  return (
    <EntryShell penguin={false}>
      <TapeTitle>
        <Tape>{t('auth.doorTitle')}</Tape>
        <Tape>{t('auth.brandTitle')}</Tape>
      </TapeTitle>
      <div className="fr-entry-penguin">
        <Penguin size={96} />
      </div>
      <div className="fr-entry-tags">
        <HangTag to="/login" hint={t('auth.doorSignIn')} tilt={3}>
          {t('auth.doorHaveAccount')}
        </HangTag>
        <HangTag to="/register" hint={t('auth.doorCreate')} tilt={-3}>
          {t('auth.doorFirstTime')}
        </HangTag>
      </div>
      {googleEnabled() && (
        <EntryFoot>
          <p className="fr-entry-small">{t('auth.doorNoPassword')}</p>
          <GoogleLoginButton onError={setError} />
          {error && (
            <Note tilt={1}>
              <p role="alert">{error}</p>
            </Note>
          )}
        </EntryFoot>
      )}
    </EntryShell>
  )
}
