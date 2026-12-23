import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { StepFoot, StepForm } from './OnboardingShell'

import { updateStake } from '@/api/season'
import { LabelField } from '@/components/fridge/LabelField'
import { MagnetNumber } from '@/components/fridge/MagnetNumber'
import { Note } from '@/components/fridge/Note'
import { PressButton } from '@/components/fridge/PressButton'
import { Sticker } from '@/components/fridge/Sticker'
import { Tape, TapeTitle } from '@/components/fridge/Tape'
import { Voucher } from '@/components/fridge/Voucher'
import { dashboardQueries } from '@/features/dashboard/queries'
import { SERVER_DEFAULT_STAKE } from '@/features/season/stake'

const SUGGESTIONS = [
  ['stakeDinner', 'stakeDinnerShort'],
  ['stakeMovie', 'stakeMovieShort'],
  ['stakeDishes', 'stakeDishesShort'],
] as const

/**
 * Who the person is playing with and what the season is worth.
 *
 * The first screen for somebody who arrived through an invite, and the last for somebody who
 * joined with a code at the end. The stake is saved to the current season when the person
 * moves on; the old flow asked for it and threw it away. The day and the scores come from the
 * season itself: the season starts when the pair was created, so "day 1" is not a given.
 */
export function PairStep({
  partnerName,
  action,
  onDone,
}: {
  partnerName: string
  action: string
  onDone: () => void
}) {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const titleId = useId()
  const season = useQuery(dashboardQueries.season())
  const saved = season.data?.stake

  const fullTexts: string[] = SUGGESTIONS.map(([full]) => t(`onboarding.${full}`))
  // The server writes its default in Portuguese when nobody has chosen; it means "dinner" in
  // any language, and is never shown as free text (same rule as the season screen).
  const untouched = saved == null || saved === SERVER_DEFAULT_STAKE
  const savedIsCustom = !untouched && !fullTexts.includes(saved)

  const [picked, setPicked] = useState<string | null>(null)
  const [writing, setWriting] = useState<boolean | null>(null)
  const [written, setWritten] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  // Until the person touches anything, the screen shows what the season already holds.
  const ownMode = writing ?? savedIsCustom
  const ownText = written ?? (savedIsCustom ? saved : '')
  const chosen = picked ?? (savedIsCustom ? null : untouched ? fullTexts[0] : saved)
  const stake = (ownMode ? ownText : (chosen ?? '')).trim()

  async function save() {
    setProblem(null)
    if (!stake) {
      setProblem(t('onboarding.stakeEmpty'))
      return
    }
    // Keeping what the season holds sends nothing, and so does keeping the untouched default:
    // writing its translation would store the default as though somebody had typed it.
    if (stake === saved || (untouched && !ownMode && stake === fullTexts[0])) {
      onDone()
      return
    }
    setSaving(true)
    try {
      await updateStake(stake)
      await queryClient.invalidateQueries({ queryKey: ['season'] })
      onDone()
    } catch {
      setProblem(t('onboarding.stakeFailed'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <StepForm onSubmit={() => void save()}>
      <div className="fr-onb-q">
        <TapeTitle>
          <Tape>{t('onboarding.pairTitle', { name: partnerName })}</Tape>
          {season.data && (
            <Tape print>
              {t('onboarding.pairDay', { day: season.data.day, total: season.data.total })}
            </Tape>
          )}
        </TapeTitle>

        <div className="fr-onb-score">
          <div>
            <Tape>{t('onboarding.you')}</Tape>
            <MagnetNumber
              size="sm"
              value={season.data?.you.score ?? 0}
              label={`${season.data?.you.score ?? 0} ${t('onboarding.points')}`}
            />
          </div>
          <span className="fr-onb-vs" aria-hidden="true">
            x
          </span>
          <div>
            <Tape>{partnerName}</Tape>
            <MagnetNumber
              size="sm"
              offset={2}
              value={season.data?.rival?.score ?? 0}
              label={`${season.data?.rival?.score ?? 0} ${t('onboarding.points')}`}
            />
          </div>
        </div>

        <h2 id={titleId}>{t('onboarding.stakeTitle')}</h2>
        <div className="fr-onb-row" role="group" aria-labelledby={titleId}>
          {SUGGESTIONS.map(([full, short], i) => (
            <Sticker
              key={full}
              tilt={[-1.2, 0.8, -0.5][i]}
              pressed={!ownMode && chosen === t(`onboarding.${full}`)}
              onClick={() => {
                setWriting(false)
                setPicked(t(`onboarding.${full}`))
              }}
            >
              {t(`onboarding.${short}`)}
            </Sticker>
          ))}
          <Sticker tilt={1.4} pressed={ownMode} onClick={() => setWriting(true)}>
            {t('onboarding.stakeOwn')}
          </Sticker>
        </div>
        {ownMode && (
          <LabelField
            label={t('onboarding.stakeLabel')}
            keepCase
            maxLength={255}
            value={ownText}
            onChange={setWritten}
          />
        )}

        {stake && (
          <Voucher
            title={stake}
            detail={
              season.data ? t('onboarding.stakeDaysLeft', { count: season.data.daysLeft }) : ''
            }
          />
        )}
        <p className="fr-onb-hint">{t('onboarding.stakeShared', { name: partnerName })}</p>
        {problem && (
          <Note tilt={0.8}>
            <p role="alert">{problem}</p>
          </Note>
        )}
      </div>
      <StepFoot>
        <PressButton type="submit" disabled={saving}>
          {saving ? t('onboarding.stakeSaving') : action}
        </PressButton>
      </StepFoot>
    </StepForm>
  )
}
