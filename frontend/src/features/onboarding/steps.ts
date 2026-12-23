import type { OnboardingValues } from './onboardingForm'

import type { Goal } from '@/types/profile'

/**
 * The screens of the onboarding, in order, one question each.
 *
 * Somebody who arrived through an invite is already in a pair when they get here, so they open
 * on the pair: who they are playing with and what the season is worth. That is the reason they
 * came. Somebody alone answers the questions first and gets the invite link at the end; if they
 * join with a code there, the stake screen takes the link's place.
 *
 * The target weight is asked only of somebody whose goal is a weight.
 */
export type StepKey =
  | 'pair'
  | 'goal'
  | 'weight'
  | 'target'
  | 'height'
  | 'birth'
  | 'sex'
  | 'routine'
  | 'result'
  | 'invite'

export function asksForTarget(goal: Goal | undefined): boolean {
  return goal === 'LOSE_WEIGHT' || goal === 'GAIN_MUSCLE'
}

export function buildSteps({
  openedPaired,
  goal,
  joinedHere,
}: {
  openedPaired: boolean
  goal: Goal | undefined
  joinedHere: boolean
}): StepKey[] {
  const questions: StepKey[] = [
    'goal',
    'weight',
    ...(asksForTarget(goal) ? (['target'] as const) : []),
    'height',
    'birth',
    'sex',
    'routine',
    'result',
  ]
  if (openedPaired) return ['pair', ...questions]
  return [...questions, joinedHere ? 'pair' : 'invite']
}

/** The typed fields each screen owns, checked before it lets the person go on. */
export const FIELDS_OF: Partial<Record<StepKey, keyof OnboardingValues>> = {
  weight: 'weightKg',
  target: 'targetWeightKg',
  height: 'heightCm',
  birth: 'birthDate',
}
