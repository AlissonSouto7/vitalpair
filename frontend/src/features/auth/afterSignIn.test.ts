import { describe, expect, it } from 'vitest'

import { joinInviteAfterSignIn } from './afterSignIn'

import { fail, ok, recording } from '@/test/msw/api'
import { server } from '@/test/msw/server'

const TOKEN = { accessToken: 'novo-token', userId: 'u1' }

describe('joinInviteAfterSignIn', () => {
  it('goes straight to the app when there is no invite', async () => {
    const join = recording('post', '/pair/join/K7Q29FMX')
    server.use(join.handler)

    expect(await joinInviteAfterSignIn(null)).toBe('/dashboard')
    expect(join.calls).toEqual([])
  })

  it('joins, then renews the session so the token points at the pair', async () => {
    const join = recording('post', '/pair/join/K7Q29FMX', () => ok({ id: 'p1' }))
    const refresh = recording('post', '/auth/refresh', () => ok(TOKEN))
    server.use(join.handler, refresh.handler)

    expect(await joinInviteAfterSignIn('K7Q29FMX')).toBe('/dashboard')
    expect(join.calls).toHaveLength(1)
    expect(refresh.calls).toHaveLength(1)
  })

  it('sends the person back to the invite when joining fails, instead of hiding it', async () => {
    // Before: `.catch(() => undefined)` and straight to the dashboard, alone, with no word.
    const join = recording('post', '/pair/join/K7Q29FMX', () => fail(409, 'Dupla completa'))
    const refresh = recording('post', '/auth/refresh', () => ok(TOKEN))
    server.use(join.handler, refresh.handler)

    expect(await joinInviteAfterSignIn('K7Q29FMX')).toBe('/invite/K7Q29FMX?failed=1')
    expect(refresh.calls).toEqual([])
  })
})
