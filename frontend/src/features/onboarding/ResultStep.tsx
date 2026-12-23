import { useTranslation } from 'react-i18next'

import { StepFoot, StepForm } from './OnboardingShell'

import { LinedPaper } from '@/components/fridge/LinedPaper'
import { PressButton } from '@/components/fridge/PressButton'
import { Tape, TapeTitle } from '@/components/fridge/Tape'
import type { Tdee } from '@/types/profile'

/**
 * The target the server computed from the answers: the calories on the title's second tape,
 * the macros on lined paper. Not in magnet numbers, which on this door mean points only.
 */
export function ResultStep({
  tdee,
  targetKg,
  action,
  onAction,
  onBack,
}: {
  tdee: Tdee
  targetKg: number | null | undefined
  action: string
  onAction: () => void
  onBack: () => void
}) {
  const { t, i18n } = useTranslation()
  const kcal = tdee.dailyCalorieTarget.toLocaleString(i18n.language)
  const lines = [
    { label: t('onboarding.protein'), value: t('onboarding.grams', { g: tdee.proteinTargetG }) },
    { label: t('onboarding.carb'), value: t('onboarding.grams', { g: tdee.carbTargetG }) },
    { label: t('onboarding.fat'), value: t('onboarding.grams', { g: tdee.fatTargetG }) },
    ...(targetKg != null
      ? [{ label: t('onboarding.targetWeight'), value: t('onboarding.kilos', { kg: targetKg }) }]
      : []),
  ]
  return (
    <StepForm onSubmit={onAction}>
      <div className="fr-onb-q">
        <TapeTitle>
          <Tape tone="cheer">{t('onboarding.resultTitle')}</Tape>
          <Tape>{t('onboarding.kcalPerDay', { kcal })}</Tape>
        </TapeTitle>
        <LinedPaper title={t('onboarding.resultPaper')} items={lines} magnet="plate" />
        <p className="fr-onb-hint">{t('onboarding.resultNote')}</p>
      </div>
      <StepFoot onBack={onBack}>
        <PressButton type="submit">{action}</PressButton>
      </StepFoot>
    </StepForm>
  )
}
