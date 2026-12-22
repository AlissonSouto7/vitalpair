import { describe, expect, it } from 'vitest'

import { buildSteps } from './steps'

describe('buildSteps', () => {
  it('opens on the pair for somebody who arrived through an invite, and ends on the target', () => {
    expect(buildSteps({ openedPaired: true, goal: 'MAINTAIN', joinedHere: false })).toEqual([
      'pair',
      'goal',
      'weight',
      'height',
      'birth',
      'sex',
      'routine',
      'result',
    ])
  })

  it('ends on the invite link for somebody alone', () => {
    const steps = buildSteps({ openedPaired: false, goal: 'MAINTAIN', joinedHere: false })
    expect(steps[0]).toBe('goal')
    expect(steps.at(-1)).toBe('invite')
    expect(steps).not.toContain('pair')
  })

  it('swaps the invite link for the stake once somebody joins with a code', () => {
    const steps = buildSteps({ openedPaired: false, goal: 'MAINTAIN', joinedHere: true })
    expect(steps.at(-1)).toBe('pair')
    expect(steps).not.toContain('invite')
  })

  it('asks for a target weight only when the goal is a weight', () => {
    expect(buildSteps({ openedPaired: false, goal: 'LOSE_WEIGHT', joinedHere: false })).toContain(
      'target',
    )
    expect(buildSteps({ openedPaired: false, goal: 'GAIN_MUSCLE', joinedHere: false })).toContain(
      'target',
    )
    expect(
      buildSteps({ openedPaired: false, goal: 'IMPROVE_FITNESS', joinedHere: false }),
    ).not.toContain('target')
    expect(buildSteps({ openedPaired: false, goal: undefined, joinedHere: false })).not.toContain(
      'target',
    )
  })
})
