import { useTranslation } from 'react-i18next'

import { judgePassword } from './password'

/**
 * The line under a new password: what is missing, or how good it is, in words.
 *
 * The paragraph exists even when empty, because a live region has to be on the page before
 * its text changes for a screen reader to announce the change.
 */
export function PasswordHint({ password }: { password: string }) {
  const { t } = useTranslation()
  const verdict = judgePassword(password)
  let text = ''
  if (verdict?.level === 'short') text = t('auth.strengthShort', { count: verdict.missing })
  if (verdict?.level === 'ok') text = t('auth.strengthOk', { count: verdict.length })
  if (verdict?.level === 'good') text = t('auth.strengthGood', { count: verdict.length })
  return (
    <p className="fr-entry-hint" aria-live="polite">
      <b>{text}</b>
    </p>
  )
}
