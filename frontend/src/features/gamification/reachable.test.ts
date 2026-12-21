import { describe, expect, it } from 'vitest'

import { isReachable } from './reachable'

import type { Badge, BadgeCategory } from '@/types/gamification'

function badge(code: string, category: BadgeCategory = 'WEIGHT'): Badge {
  return { code, name: code, description: '', icon: null, category }
}

/**
 * Quais medalhas o catálogo mostra para cada objetivo.
 *
 * A grade mostrava as nove para todo mundo, então quem quer perder peso via "Firme no
 * lugar", que premia manter o peso e que ela nunca vai poder ganhar, no meio das que ainda
 * faltam. O que estes testes seguram é que a tela só promete o que a pessoa pode cumprir.
 */
describe('isReachable', () => {
  it('shows the ladder to whoever is moving, and hides the one for standing still', () => {
    for (const goal of ['LOSE_WEIGHT', 'GAIN_MUSCLE'] as const) {
      expect(isReachable(badge('WEIGHT_FIRST_KILO'), goal)).toBe(true)
      expect(isReachable(badge('WEIGHT_THREE_KILOS'), goal)).toBe(true)
      expect(isReachable(badge('WEIGHT_SEVEN_KILOS'), goal)).toBe(true)
      expect(isReachable(badge('WEIGHT_STEADY'), goal)).toBe(false)
    }
  })

  it('shows only the standing-still one to whoever chose to maintain', () => {
    // O espelho do caso acima: para quem quer manter, andar é o problema, e as três da
    // escada são tão impossíveis quanto "Firme no lugar" é para quem quer perder.
    expect(isReachable(badge('WEIGHT_STEADY'), 'MAINTAIN')).toBe(true)
    expect(isReachable(badge('WEIGHT_FIRST_KILO'), 'MAINTAIN')).toBe(false)
    expect(isReachable(badge('WEIGHT_THREE_KILOS'), 'MAINTAIN')).toBe(false)
    expect(isReachable(badge('WEIGHT_SEVEN_KILOS'), 'MAINTAIN')).toBe(false)
  })

  it('hides every weight badge from whoever has no weight goal', () => {
    // IMPROVE_FITNESS não concede nenhuma: o servidor não sabe para que lado torcer, e a
    // tela não deve prometer o que nunca vai ser dado.
    for (const code of [
      'WEIGHT_FIRST_KILO',
      'WEIGHT_THREE_KILOS',
      'WEIGHT_SEVEN_KILOS',
      'WEIGHT_STEADY',
    ]) {
      expect(isReachable(badge(code), 'IMPROVE_FITNESS')).toBe(false)
    }
  })

  it('never hides a badge that has nothing to do with weight', () => {
    for (const goal of ['LOSE_WEIGHT', 'MAINTAIN', 'IMPROVE_FITNESS', null] as const) {
      expect(isReachable(badge('FIRST_MEAL', 'NUTRITION'), goal)).toBe(true)
      expect(isReachable(badge('FIRST_ACTIVITY', 'WORKOUT'), goal)).toBe(true)
      expect(isReachable(badge('STREAK_7_NUTRITION', 'CONSISTENCY'), goal)).toBe(true)
      expect(isReachable(badge('PAIR_FORMED', 'SOCIAL'), goal)).toBe(true)
    }
  })

  it('shows everything while the goal is unknown, rather than flashing a shorter grid', () => {
    // O perfil é uma consulta separada. Esconder metade do catálogo enquanto ela não volta
    // faria a grade encolher na frente da pessoa e crescer de novo um instante depois.
    for (const code of ['WEIGHT_FIRST_KILO', 'WEIGHT_STEADY']) {
      expect(isReachable(badge(code), null)).toBe(true)
      expect(isReachable(badge(code), undefined)).toBe(true)
    }
  })
})
