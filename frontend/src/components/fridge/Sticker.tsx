import type { ButtonHTMLAttributes, ReactNode } from 'react'

import { lean } from './tilt'

/**
 * A sticker: one choice among several, like the ready-made replies to a partner's note.
 *
 * `pressed` makes it a toggle and tells assistive technology which one is chosen; without
 * it the sticker is a plain button that acts once.
 */
export function Sticker({
  type = 'button',
  pressed,
  tilt,
  children,
  ...rest
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'className'> & {
  type?: 'button' | 'submit'
  pressed?: boolean
  tilt?: number
  children: ReactNode
}) {
  return (
    <button type={type} className="fr-sticker" aria-pressed={pressed} style={lean(tilt)} {...rest}>
      {children}
    </button>
  )
}
