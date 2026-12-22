import type { ButtonHTMLAttributes, ReactNode } from 'react'

import { lean } from './tilt'

/**
 * A sticker: one choice among several, like the ready-made replies to a partner's note.
 *
 * `pressed` makes it a toggle and tells assistive technology which one is chosen; without
 * it the sticker is a plain button that acts once.
 *
 * `hint` turns it into a wide card with a second, smaller line, for a choice that needs a word
 * of explanation ("Perder peso: comer um pouco menos do que gasta"). The line is part of the
 * button, so it is read as part of its name.
 */
export function Sticker({
  type = 'button',
  pressed,
  tilt,
  hint,
  children,
  ...rest
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'className'> & {
  type?: 'button' | 'submit'
  pressed?: boolean
  tilt?: number
  hint?: string
  children: ReactNode
}) {
  return (
    <button
      type={type}
      className={hint ? 'fr-sticker fr-sticker--card' : 'fr-sticker'}
      aria-pressed={pressed}
      style={lean(tilt)}
      {...rest}
    >
      {hint ? (
        <>
          <b>{children}</b> <small>{hint}</small>
        </>
      ) : (
        children
      )}
    </button>
  )
}
