import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { peekPendingInvite, savePendingInvite, takePendingInvite } from './pendingInvite'

/**
 * The invite code held between registering and the first sign-in.
 *
 * The activation link is opened from a mail app, which almost always means a new tab, and a
 * new tab starts with an empty sessionStorage. Kept there, the code was gone by the time the
 * person signed in, and "Aceitar e criar conta" created an account that joined nobody.
 */
describe('pendingInvite', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('is still there when the activation link opens in another tab', () => {
    savePendingInvite('K7Q29FMX', 'voce@email.com')
    // What a new tab sees: nothing in sessionStorage.
    sessionStorage.clear()

    expect(takePendingInvite('voce@email.com')).toBe('K7Q29FMX')
  })

  it('is used once', () => {
    savePendingInvite('K7Q29FMX', 'voce@email.com')

    takePendingInvite('voce@email.com')

    expect(takePendingInvite('voce@email.com')).toBeNull()
  })

  it('goes only to the address that registered with it', () => {
    // On a shared computer, the next person to sign in must not land in a pair they never
    // chose. The code stays for the person it belongs to.
    savePendingInvite('K7Q29FMX', 'voce@email.com')

    expect(takePendingInvite('outra@email.com')).toBeNull()
    expect(takePendingInvite('VOCE@email.com ')).toBe('K7Q29FMX')
  })

  it('expires with the activation link, after 24 hours', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-22T10:00:00Z'))
    savePendingInvite('K7Q29FMX', 'voce@email.com')

    vi.setSystemTime(new Date('2026-12-23T10:00:01Z'))

    expect(takePendingInvite('voce@email.com')).toBeNull()
    expect(peekPendingInvite()).toBeNull()
  })

  it('can be read without being used, for the screen that says whose invite it is', () => {
    savePendingInvite('K7Q29FMX', 'voce@email.com')

    expect(peekPendingInvite()).toBe('K7Q29FMX')
    expect(takePendingInvite('voce@email.com')).toBe('K7Q29FMX')
  })

  it('treats a damaged entry as no entry', () => {
    localStorage.setItem('vitalpair-pending-invite', '{not json')

    expect(peekPendingInvite()).toBeNull()
    expect(takePendingInvite('voce@email.com')).toBeNull()
  })
})
