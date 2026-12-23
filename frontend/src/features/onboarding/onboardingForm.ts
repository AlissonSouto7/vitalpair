import { z } from 'zod'

import { GOAL_VALUES, LEVEL_VALUES, profileSchema } from '../profile/profileForm'

/**
 * Everything the onboarding collects, which is the whole profile the server needs before it
 * can compute a target. Sent in one request when the routine is chosen.
 *
 * Built on the profile's own schema rather than restating its bounds. The name is part of it
 * but never asked: it comes from sign-up, and the page fills it in from the profile.
 */
export const onboardingSchema = profileSchema
  .extend({
    goal: z.enum(GOAL_VALUES),
    activityLevel: z.enum(LEVEL_VALUES),
  })
  /*
   * The target weight has to agree with the goal. Somebody losing weight who types a target
   * above today's weight has most likely swapped the numbers. The server refuses it too; this
   * is the same warning arriving before the round trip. No target, nothing to check: the field
   * is optional on purpose.
   */
  .superRefine((values, ctx) => {
    const problem = targetWeightProblem(values)
    if (problem) {
      ctx.addIssue({ code: 'custom', path: ['targetWeightKg'], message: problem })
    }
  })

/**
 * What is wrong with the target weight, or null.
 *
 * A function and not only the refinement, because the target screen needs it before the rest
 * of the form is valid: zod runs object refinements only once every field passes, and the
 * routine has not been answered yet at that point.
 */
export function targetWeightProblem(values: {
  targetWeightKg?: number | null
  weightKg?: number | null
  goal?: string | null
}): 'targetAboveCurrent' | 'targetBelowCurrent' | null {
  const { targetWeightKg: target, weightKg: current, goal } = values
  if (target == null || current == null) return null
  if (goal === 'LOSE_WEIGHT' && target >= current) return 'targetAboveCurrent'
  if (goal === 'GAIN_MUSCLE' && target <= current) return 'targetBelowCurrent'
  return null
}

export type OnboardingValues = z.infer<typeof onboardingSchema>

/** A typed number: empty is "not answered", a comma is a decimal point, as people type it here. */
export function toNumber(typed: string): number | undefined {
  const clean = typed.trim().replace(',', '.')
  return clean === '' ? undefined : Number(clean)
}
