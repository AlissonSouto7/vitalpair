import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'

import { getTdee, updateProfile } from '../../api/profile'
import { profileQueries } from '../profile/queries'

import { InviteStep } from './InviteStep'
import {
  onboardingSchema,
  targetWeightProblem,
  toNumber,
  type OnboardingValues,
} from './onboardingForm'
import { OnboardingShell } from './OnboardingShell'
import { PairStep } from './PairStep'
import { GoalStep, RoutineStep, SexStep, TypedStep } from './QuestionSteps'
import { ResultStep } from './ResultStep'
import { asksForTarget, buildSteps, FIELDS_OF, type StepKey } from './steps'

import { dashboardQueries } from '@/features/dashboard/queries'
import { usePartnerName } from '@/features/pair/usePartnerName'
import { useAuth } from '@/hooks/useAuth'
import { firstName } from '@/shared/format/name'
import { RouteFallback } from '@/shared/ui/RouteFallback'
import type { Pair } from '@/types/pair'
import type { ActivityLevel, Goal, Sex, Tdee } from '@/types/profile'

const ERROR_KEY = {
  weightKg: 'onboarding.weightInvalid',
  targetWeightKg: 'onboarding.targetInvalid',
  heightCm: 'onboarding.heightInvalid',
  birthDate: 'onboarding.birthInvalid',
} as const

/**
 * The questions a new account answers before the app makes sense: the target needs them.
 *
 * Waits for the profile and the pair before drawing anything, because the pair decides the
 * order of the screens: somebody who arrived through an invite is already in a pair and opens
 * on it.
 */
export function OnboardingPage() {
  const profile = useQuery(profileQueries.profile())
  const pair = useQuery(dashboardQueries.pair())
  if (profile.isPending || pair.isPending) return <RouteFallback />
  return <OnboardingFlow name={profile.data?.name ?? ''} pair={pair.data ?? null} />
}

function OnboardingFlow({ name, pair }: { name: string; pair: Pair | null }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { logout } = useAuth()
  const partnerName = firstName(usePartnerName())

  // Decided once: joining with a code at the end must not move the screens around.
  const [openedPaired] = useState(pair?.status === 'ACTIVE')
  const [joinedHere, setJoinedHere] = useState(false)

  const form = useForm<OnboardingValues>({
    resolver: zodResolver(onboardingSchema),
    mode: 'onTouched',
    defaultValues: { name, birthDate: '', targetWeightKg: null },
  })
  const values = useWatch({ control: form.control })
  const goal = values.goal

  const stepsFor = (g: Goal | undefined = form.getValues('goal')) =>
    buildSteps({ openedPaired, goal: g, joinedHere })
  const steps = stepsFor(goal)
  const [current, setCurrent] = useState<StepKey>(steps[0])
  const index = Math.max(0, steps.indexOf(current))

  const [tdee, setTdee] = useState<Tdee | null>(null)
  const [calc, setCalc] = useState<'idle' | 'busy' | 'failed'>('idle')

  function advance(from: StepKey, g?: Goal) {
    const list = stepsFor(g)
    const next = list[list.indexOf(from) + 1]
    if (next) setCurrent(next)
  }
  function back() {
    const prev = steps[index - 1]
    if (prev) setCurrent(prev)
  }
  function finish() {
    void navigate('/dashboard')
  }
  async function exit() {
    await logout()
    void navigate('/login')
  }

  function errorOf(field: keyof OnboardingValues): string | undefined {
    const error = form.formState.errors[field]
    if (!error) return undefined
    if (error.message === 'targetAboveCurrent' || error.message === 'targetBelowCurrent') {
      return t(`onboarding.${error.message}`, { kg: form.getValues('weightKg') })
    }
    return field in ERROR_KEY
      ? t(ERROR_KEY[field as keyof typeof ERROR_KEY])
      : t('onboarding.weightInvalid')
  }

  async function confirm(key: StepKey) {
    const field = FIELDS_OF[key]
    if (!field) return
    if (!(await form.trigger(field))) return
    if (key === 'target') {
      const problem = targetWeightProblem(form.getValues())
      if (problem) {
        form.setError('targetWeightKg', { type: 'custom', message: problem })
        return
      }
    }
    advance(key)
  }

  function chooseGoal(g: Goal) {
    form.setValue('goal', g)
    if (!asksForTarget(g)) {
      form.setValue('targetWeightKg', null)
      form.clearErrors('targetWeightKg')
    }
    advance('goal', g)
  }

  /*
   * Choosing the routine saves the whole profile in one request and asks for the target. One
   * request on purpose: saving screen by screen would leave an account half described if
   * somebody closed the tab in the middle.
   */
  async function calculate() {
    setCalc('busy')
    await form.handleSubmit(
      async (valid) => {
        try {
          await updateProfile(valid)
          // The router reads the profile from the cache; without this it still sees the empty
          // one and sends the person back here once they finish.
          await queryClient.invalidateQueries({ queryKey: ['profile'] })
          setTdee(await getTdee())
          setCalc('idle')
          advance('routine')
        } catch {
          setCalc('failed')
        }
      },
      () => {
        setCalc('idle')
        const wrong = steps.find((k) => {
          const field = FIELDS_OF[k]
          return field && form.getFieldState(field).invalid
        })
        if (wrong) setCurrent(wrong)
      },
    )()
  }

  const numberValue = (field: 'weightKg' | 'targetWeightKg' | 'heightCm') => {
    const v = values[field]
    return v == null || Number.isNaN(v) ? '' : String(v)
  }
  const setNumber = (field: 'weightKg' | 'targetWeightKg' | 'heightCm') => (typed: string) => {
    form.setValue(field, toNumber(typed) as number, {
      shouldValidate: form.formState.errors[field] != null,
    })
  }

  const isLast = index === steps.length - 1
  let screen
  switch (current) {
    case 'pair':
      screen = (
        <PairStep
          partnerName={partnerName}
          action={isLast ? t('onboarding.finishPair') : t('onboarding.stakeSave')}
          onDone={() => (isLast ? finish() : advance('pair'))}
        />
      )
      break
    case 'goal':
      screen = <GoalStep value={goal} onChoose={chooseGoal} />
      break
    case 'weight':
      screen = (
        <TypedStep
          title={t('onboarding.weightTitle')}
          label={t('onboarding.weightLabel')}
          unit="kg"
          value={numberValue('weightKg')}
          onChange={setNumber('weightKg')}
          placeholder={t('onboarding.weightPlaceholder')}
          hint={t('onboarding.weightHint')}
          error={errorOf('weightKg')}
          onNext={() => void confirm('weight')}
          onBack={back}
        />
      )
      break
    case 'target':
      screen = (
        <TypedStep
          title={t('onboarding.targetTitle')}
          why={
            goal === 'GAIN_MUSCLE' ? t('onboarding.targetForGain') : t('onboarding.targetForLose')
          }
          label={t('onboarding.targetLabel')}
          unit="kg"
          value={numberValue('targetWeightKg')}
          onChange={setNumber('targetWeightKg')}
          placeholder={t('onboarding.targetPlaceholder')}
          hint={t('onboarding.targetHint')}
          error={errorOf('targetWeightKg')}
          onNext={() => void confirm('target')}
          onBack={back}
          onSkip={() => {
            form.setValue('targetWeightKg', null)
            form.clearErrors('targetWeightKg')
            advance('target')
          }}
        />
      )
      break
    case 'height':
      screen = (
        <TypedStep
          title={t('onboarding.heightTitle')}
          label={t('onboarding.heightLabel')}
          unit="cm"
          value={numberValue('heightCm')}
          onChange={setNumber('heightCm')}
          placeholder={t('onboarding.heightPlaceholder')}
          error={errorOf('heightCm')}
          onNext={() => void confirm('height')}
          onBack={back}
        />
      )
      break
    case 'birth':
      screen = (
        <TypedStep
          title={t('onboarding.birthTitle')}
          label={t('onboarding.birthLabel')}
          type="date"
          value={values.birthDate ?? ''}
          onChange={(v) =>
            form.setValue('birthDate', v, {
              shouldValidate: form.formState.errors.birthDate != null,
            })
          }
          max={new Date().toISOString().slice(0, 10)}
          hint={t('onboarding.birthHint')}
          error={errorOf('birthDate')}
          onNext={() => void confirm('birth')}
          onBack={back}
        />
      )
      break
    case 'sex':
      screen = (
        <SexStep
          value={values.sex}
          onChoose={(s: Sex) => {
            form.setValue('sex', s)
            advance('sex')
          }}
          onBack={back}
        />
      )
      break
    case 'routine':
      screen = (
        <RoutineStep
          value={values.activityLevel}
          state={calc}
          onChoose={(level: ActivityLevel) => {
            form.setValue('activityLevel', level)
            void calculate()
          }}
          onRetry={() => void calculate()}
          onBack={back}
        />
      )
      break
    case 'result':
      screen = tdee && (
        <ResultStep
          tdee={tdee}
          targetKg={values.targetWeightKg}
          action={isLast ? t('onboarding.finishPair') : t('onboarding.continue')}
          onAction={() => (isLast ? finish() : advance('result'))}
          onBack={back}
        />
      )
      break
    case 'invite':
      screen = (
        <InviteStep
          code={pair?.inviteCode}
          onJoined={() => {
            setJoinedHere(true)
            setCurrent('pair')
          }}
          onFinish={finish}
          onBack={back}
        />
      )
      break
  }

  return (
    <OnboardingShell
      stepKey={current}
      step={index + 1}
      total={steps.length}
      onExit={() => void exit()}
    >
      {screen}
    </OnboardingShell>
  )
}
