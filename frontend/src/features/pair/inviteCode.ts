/**
 * What an invite code looks like and the link that carries it.
 *
 * Eight characters from an alphabet without the ones people confuse when reading a code aloud
 * (I, O, 0, 1), which is how the backend generates them. One place, because the pair screen and
 * the onboarding both accept a typed code and both hand out the link.
 */
export const INVITE_CODE = /^[A-HJ-NP-Z2-9]{8}$/

export function inviteLink(code: string): string {
  return `${window.location.origin}/invite/${encodeURIComponent(code)}`
}
