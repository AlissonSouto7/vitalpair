import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { StepFoot, StepForm, TapToGo } from './OnboardingShell'

import { LabelField } from '@/components/fridge/LabelField'
import { Note } from '@/components/fridge/Note'
import { PressButton } from '@/components/fridge/PressButton'
import { Sticker } from '@/components/fridge/Sticker'
import { Tape, TapeTitle } from '@/components/fridge/Tape'
import type { ActivityLevel, Goal, Sex } from '@/types/profile'

/**
 * The questions, one per screen.
 *
 * A screen with choices moves on as soon as one is tapped: there is nothing else to do on it,
 * and a "Continuar" under four options is a second tap for nothing. Coming back and tapping the
 * same option again moves on too. A screen with a typed answer has a button, because the
 * person decides when the number is finished.
 */

const LEAN = [-0.6, 0.4, -0.3, 0.5, -0.4]

function Title({ title, why }: { title: string; why?: string }) {
  return (
    <TapeTitle>
      <Tape>{title}</Tape>
      {why && <Tape print>{why}</Tape>}
    </TapeTitle>
  )
}

function Choices<T extends string>({
  label,
  options,
  value,
  onChoose,
}: {
  label: string
  options: { value: T; label: string; hint: string }[]
  value: T | undefined
  onChoose: (value: T) => void
}) {
  return (
    <div className="fr-onb-choices" role="group" aria-label={label}>
      {options.map((o, i) => (
        <Sticker
          key={o.value}
          hint={o.hint}
          pressed={value === o.value}
          tilt={LEAN[i % LEAN.length]}
          onClick={() => onChoose(o.value)}
        >
          {o.label}
        </Sticker>
      ))}
    </div>
  )
}

export function GoalStep({
  value,
  onChoose,
}: {
  value: Goal | undefined
  onChoose: (goal: Goal) => void
}) {
  const { t } = useTranslation()
  const options: { value: Goal; label: string; hint: string }[] = [
    {
      value: 'LOSE_WEIGHT',
      label: t('onboarding.goalLoseLabel'),
      hint: t('onboarding.goalLoseHint'),
    },
    {
      value: 'GAIN_MUSCLE',
      label: t('onboarding.goalGainLabel'),
      hint: t('onboarding.goalGainHint'),
    },
    {
      value: 'MAINTAIN',
      label: t('onboarding.goalMaintainLabel'),
      hint: t('onboarding.goalMaintainHint'),
    },
    {
      value: 'IMPROVE_FITNESS',
      label: t('onboarding.goalFitnessLabel'),
      hint: t('onboarding.goalFitnessHint'),
    },
  ]
  return (
    <StepForm>
      <div className="fr-onb-q">
        <Title title={t('onboarding.goalTitle')} />
        <Choices
          label={t('onboarding.goalTitle')}
          options={options}
          value={value}
          onChoose={onChoose}
        />
      </div>
      <StepFoot>
        <TapToGo />
      </StepFoot>
    </StepForm>
  )
}

/** A screen with one typed answer: weight, target, height or birth date. */
export function TypedStep({
  title,
  why,
  label,
  unit,
  type = 'text',
  value,
  onChange,
  placeholder,
  max,
  hint,
  error,
  onNext,
  onBack,
  onSkip,
}: {
  title: string
  why?: string
  label: string
  unit?: string
  type?: 'text' | 'date'
  value: string
  onChange: (value: string) => void
  placeholder?: string
  max?: string
  hint?: ReactNode
  error?: string
  onNext: () => void
  onBack: () => void
  onSkip?: () => void
}) {
  const { t } = useTranslation()
  return (
    <StepForm onSubmit={onNext}>
      <div className="fr-onb-q">
        <Title title={title} why={why} />
        <LabelField
          label={label}
          unit={unit}
          type={type}
          inputMode={type === 'text' ? 'decimal' : undefined}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          max={max}
          error={error}
        />
        {hint && <p className="fr-onb-hint">{hint}</p>}
      </div>
      <StepFoot onBack={onBack}>
        <PressButton type="submit">{t('onboarding.continue')}</PressButton>
        {onSkip && (
          <button type="button" className="fr-link" onClick={onSkip}>
            {t('onboarding.skip')}
          </button>
        )}
      </StepFoot>
    </StepForm>
  )
}

export function SexStep({
  value,
  onChoose,
  onBack,
}: {
  value: Sex | undefined
  onChoose: (sex: Sex) => void
  onBack: () => void
}) {
  const { t } = useTranslation()
  const options: { value: Sex; label: string }[] = [
    { value: 'FEMALE', label: t('onboarding.sexFemale') },
    { value: 'MALE', label: t('onboarding.sexMale') },
    { value: 'OTHER', label: t('onboarding.sexOther') },
  ]
  return (
    <StepForm>
      <div className="fr-onb-q">
        <Title title={t('onboarding.sexTitle')} why={t('onboarding.sexWhy')} />
        <div className="fr-onb-stack" role="group" aria-label={t('onboarding.sexTitle')}>
          {options.map((o, i) => (
            <Sticker
              key={o.value}
              pressed={value === o.value}
              tilt={LEAN[i]}
              onClick={() => onChoose(o.value)}
            >
              {o.label}
            </Sticker>
          ))}
        </div>
      </div>
      <StepFoot onBack={onBack}>
        <TapToGo />
      </StepFoot>
    </StepForm>
  )
}

/**
 * How active the person is. Choosing is what saves the profile and asks for the target, so
 * this is the one choice screen that can fail: the failure stays here, with the answers kept
 * and a button to try again.
 */
export function RoutineStep({
  value,
  state,
  onChoose,
  onRetry,
  onBack,
}: {
  value: ActivityLevel | undefined
  state: 'idle' | 'busy' | 'failed'
  onChoose: (level: ActivityLevel) => void
  onRetry: () => void
  onBack: () => void
}) {
  const { t } = useTranslation()
  const options: { value: ActivityLevel; label: string; hint: string }[] = [
    {
      value: 'SEDENTARY',
      label: t('onboarding.actSedentaryLabel'),
      hint: t('onboarding.actSedentaryHint'),
    },
    { value: 'LIGHT', label: t('onboarding.actLightLabel'), hint: t('onboarding.actLightHint') },
    {
      value: 'MODERATE',
      label: t('onboarding.actModerateLabel'),
      hint: t('onboarding.actModerateHint'),
    },
    {
      value: 'ACTIVE',
      label: t('onboarding.actActiveLabel'),
      hint: t('onboarding.actActiveHint'),
    },
    {
      value: 'VERY_ACTIVE',
      label: t('onboarding.actVeryActiveLabel'),
      hint: t('onboarding.actVeryActiveHint'),
    },
  ]
  return (
    <StepForm>
      <div className="fr-onb-q">
        <Title title={t('onboarding.routineTitle')} why={t('onboarding.routineWhy')} />
        <Choices
          label={t('onboarding.routineTitle')}
          options={options}
          value={value}
          onChoose={(level) => {
            if (state !== 'busy') onChoose(level)
          }}
        />
        {state === 'failed' && (
          <Note tilt={0.8}>
            <p role="alert">{t('onboarding.calcFailed')}</p>
          </Note>
        )}
      </div>
      <StepFoot onBack={state === 'busy' ? undefined : onBack}>
        {state === 'busy' && <PressButton disabled>{t('onboarding.calculating')}</PressButton>}
        {state === 'failed' && <PressButton onClick={onRetry}>{t('onboarding.retry')}</PressButton>}
        {state === 'idle' && <TapToGo />}
      </StepFoot>
    </StepForm>
  )
}
