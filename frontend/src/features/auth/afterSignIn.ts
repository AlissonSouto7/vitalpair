import { refreshSession } from '@/api/auth'
import { joinPair } from '@/api/pair'

/**
 * Where to go once a session exists, joining the pair first when the person came with an
 * invite. Password and Google sign-in both end here, so the two cannot drift apart again: the
 * Google path used to ignore the invite altogether.
 *
 * A failed join is not swallowed. The person lands on the invite, which shows why it cannot be
 * accepted (already full, replaced, their own code) and offers to try again; the dashboard of
 * somebody who believes they are in a pair and is not is the worst place to find out.
 *
 * After joining, the session is renewed because the access token carries the tenant id, and
 * the old one still points at the person's solo space.
 */
export async function joinInviteAfterSignIn(code: string | null): Promise<string> {
  if (!code) return '/dashboard'
  try {
    await joinPair(code)
  } catch {
    return `/invite/${encodeURIComponent(code)}?failed=1`
  }
  try {
    await refreshSession()
  } catch {
    // The join happened; only the token is stale. The client renews it on the next 401, so
    // sending the person back to the invite would show them a pair they are already in.
  }
  return '/dashboard'
}
