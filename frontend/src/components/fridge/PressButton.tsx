import type { ButtonHTMLAttributes, ReactNode } from 'react'

import './tilt'

/**
 * The one action of a screen ("Comi", "Ligar de novo"), in pen red with a press you can
 * feel. One per screen: two of them and neither is the action any more.
 *
 * The fridge has three buttons and only three: this, the Sticker for choosing, and the
 * HangTag for opening. All are real buttons at least 44 pixels tall that default to
 * type="button", so none submits a form by accident.
 */
export function PressButton({
  type = 'button',
  children,
  ...rest
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'className'> & {
  type?: 'button' | 'submit'
  children: ReactNode
}) {
  return (
    <button type={type} className="fr-press" {...rest}>
      {children}
    </button>
  )
}
