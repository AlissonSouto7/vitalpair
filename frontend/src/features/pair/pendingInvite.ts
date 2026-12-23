/**
 * An invite code held between registering and the first sign-in.
 *
 * Registration returns no session, so a person who arrived through an invite cannot join the
 * pair on the spot: joining needs a token. The code waits here until they come back through
 * the activation link and sign in, and the sign-in screen consumes it.
 *
 * localStorage, because the activation link is opened from a mail app and lands in a new tab,
 * where sessionStorage starts empty. Two limits keep a stale code from dropping somebody into
 * a pair they never chose: it lasts as long as the activation link (24 hours), and it goes
 * only to the address that registered with it, so another person signing in on the same
 * computer neither gets it nor erases it.
 */
const KEY = 'vitalpair-pending-invite'

/** The activation link's lifetime, vitalpair.email-verification.token-ttl-ms on the server. */
const LIFETIME_MS = 24 * 60 * 60 * 1000

interface Pending {
  code: string
  email: string
  savedAt: number
}

const normalize = (email: string) => email.trim().toLowerCase()

function read(): Pending | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const value = JSON.parse(raw) as Partial<Pending>
    if (typeof value.code !== 'string' || typeof value.email !== 'string') return null
    if (typeof value.savedAt !== 'number' || Date.now() - value.savedAt > LIFETIME_MS) {
      localStorage.removeItem(KEY)
      return null
    }
    return value as Pending
  } catch {
    // Site data blocked, or an entry that is not ours to read: there is no pending code.
    return null
  }
}

export function savePendingInvite(code: string, email: string): void {
  try {
    const pending: Pending = {
      code: code.trim().toUpperCase(),
      email: normalize(email),
      savedAt: Date.now(),
    }
    localStorage.setItem(KEY, JSON.stringify(pending))
  } catch {
    // Without storage the invite can still be accepted from its link after signing in.
  }
}

/** The pending code, left in place: for a screen that only says whose invite it is. */
export function peekPendingInvite(): string | null {
  return read()?.code ?? null
}

/** Reads and clears the code if it belongs to this address, so it is used at most once. */
export function takePendingInvite(email: string): string | null {
  const pending = read()
  if (!pending || pending.email !== normalize(email)) return null
  try {
    localStorage.removeItem(KEY)
  } catch {
    // Nothing to clear when storage is blocked.
  }
  return pending.code
}
