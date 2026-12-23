/** The server's rule (RegisterRequest and the reset endpoint): 8 to 100 characters. */
export const PASSWORD_MIN = 8
export const PASSWORD_MAX = 100

export type PasswordVerdict =
  { level: 'short'; missing: number } | { level: 'ok' | 'good'; length: number }

/**
 * What the screen says about a password while it is typed.
 *
 * Three verdicts and no score: "short" is the only one that blocks, and the other two differ
 * by the one piece of advice that is worth giving, mixing letters and numbers. A four-step
 * meter used to call "senha123" as strong as a long passphrase, in green, which is the
 * colour the rest of the product uses for "done".
 *
 * Null for an empty field: there is nothing to judge yet.
 */
export function judgePassword(password: string): PasswordVerdict | null {
  if (!password) return null
  if (password.length < PASSWORD_MIN) {
    return { level: 'short', missing: PASSWORD_MIN - password.length }
  }
  const mixed = /\p{L}/u.test(password) && /\d/.test(password)
  return { level: mixed ? 'good' : 'ok', length: password.length }
}
