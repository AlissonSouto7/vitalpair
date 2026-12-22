import { describe, expect, it } from 'vitest'

import { judgePassword } from './password'

describe('judgePassword', () => {
  it('says nothing about a password nobody has typed yet', () => {
    expect(judgePassword('')).toBeNull()
  })

  it('counts what is missing on a short one, since that is what blocks', () => {
    expect(judgePassword('abc12')).toEqual({ level: 'short', missing: 3 })
    expect(judgePassword('abcdefg')).toEqual({ level: 'short', missing: 1 })
  })

  it('lets a long enough one through, asking for letters and numbers when one is missing', () => {
    expect(judgePassword('geladeira')).toEqual({ level: 'ok', length: 9 })
    expect(judgePassword('12345678')).toEqual({ level: 'ok', length: 8 })
  })

  it('calls it good once it mixes letters and numbers, accents included', () => {
    expect(judgePassword('geladeira2026')).toEqual({ level: 'good', length: 13 })
    expect(judgePassword('pão12345')).toEqual({ level: 'good', length: 8 })
  })
})
