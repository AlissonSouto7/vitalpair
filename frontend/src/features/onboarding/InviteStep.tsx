import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

import { StepFoot } from './OnboardingShell'

import { refreshSession } from '@/api/auth'
import { joinPair } from '@/api/pair'
import { LabelField } from '@/components/fridge/LabelField'
import { Note } from '@/components/fridge/Note'
import { PressButton } from '@/components/fridge/PressButton'
import { Sticker } from '@/components/fridge/Sticker'
import { Tape, TapeTitle } from '@/components/fridge/Tape'
import { INVITE_CODE, inviteLink } from '@/features/pair/inviteCode'
import { getApiErrorMessage, getStatus } from '@/shared/api/errors'

/**
 * The last screen for somebody alone: the link to send, or a code somebody sent them.
 *
 * Going on alone is a real answer, so the main button opens the app either way; the link stays
 * on the pair screen. Joining with a code here makes the pair on the spot, renews the session
 * (the token carries the pair) and hands over to the stake screen.
 */
export function InviteStep({
  code,
  onJoined,
  onFinish,
  onBack,
}: {
  code: string | undefined
  onJoined: () => void
  onFinish: () => void
  onBack: () => void
}) {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const [typed, setTyped] = useState('')
  const [codeError, setCodeError] = useState<string | undefined>()
  const [problem, setProblem] = useState<string | null>(null)
  const [joining, setJoining] = useState(false)
  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function'

  async function copy() {
    if (!code) return
    await navigator.clipboard.writeText(inviteLink(code))
    toast.success(t('onboarding.linkCopied'))
  }

  function share() {
    if (!code) return
    navigator.share({ text: t('onboarding.shareText'), url: inviteLink(code) }).catch(() => {
      // Closing the share sheet rejects; there is nothing to tell the person.
    })
  }

  async function join() {
    setProblem(null)
    const clean = typed.trim().toUpperCase()
    if (!INVITE_CODE.test(clean)) {
      setCodeError(t('onboarding.codeInvalid'))
      return
    }
    setCodeError(undefined)
    setJoining(true)
    try {
      await joinPair(clean)
      await refreshSession().catch(() => undefined)
      await queryClient.invalidateQueries({ queryKey: ['pair'] })
      await queryClient.invalidateQueries({ queryKey: ['season'] })
      onJoined()
    } catch (err) {
      setProblem(
        getStatus(err) === 404
          ? t('onboarding.joinFailed')
          : getApiErrorMessage(err, t('onboarding.joinFailed')),
      )
    } finally {
      setJoining(false)
    }
  }

  return (
    <div className="fr-onb-step">
      <div className="fr-onb-q">
        <TapeTitle>
          <Tape>{t('onboarding.inviteTitle')}</Tape>
          <Tape print>{t('onboarding.inviteSolo')}</Tape>
        </TapeTitle>

        {code && (
          <Note tone="mine" magnet="sneaker" tilt={-1}>
            <p>{t('onboarding.inviteNote')}</p>
            <p className="fr-onb-link">{inviteLink(code)}</p>
            <div className="fr-onb-row">
              <Sticker tilt={-1.5} onClick={() => void copy()}>
                {t('onboarding.copyLink')}
              </Sticker>
              {canShare && (
                <Sticker tilt={1} onClick={share}>
                  {t('onboarding.shareLink')}
                </Sticker>
              )}
            </div>
          </Note>
        )}

        <form
          className="fr-onb-stack"
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            void join()
          }}
        >
          <h2>{t('onboarding.codeTitle')}</h2>
          <LabelField
            label={t('onboarding.codeLabel')}
            value={typed}
            onChange={(v) => setTyped(v.toUpperCase())}
            placeholder={t('onboarding.codePlaceholder')}
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={8}
            error={codeError}
          />
          {problem && (
            <Note tilt={0.8}>
              <p role="alert">{problem}</p>
            </Note>
          )}
          <div className="fr-onb-row">
            <Sticker type="submit" tilt={-1} disabled={joining}>
              {joining ? t('onboarding.joining') : t('onboarding.join')}
            </Sticker>
          </div>
        </form>
        <p className="fr-onb-hint">{t('onboarding.inviteLater')}</p>
      </div>
      <StepFoot onBack={onBack}>
        <PressButton onClick={onFinish}>{t('onboarding.finishSolo')}</PressButton>
      </StepFoot>
    </div>
  )
}
