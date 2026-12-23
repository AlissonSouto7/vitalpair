import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'

import './tilt'

/**
 * The one action of a screen ("Comi", "Ligar de novo"), in pen red with a press you can
 * feel. One per screen: two of them and neither is the action any more.
 *
 * The fridge has three buttons and only three: this, the Sticker for choosing, and the
 * HangTag for opening. All are real buttons at least 44 pixels tall that default to
 * type="button", so none submits a form by accident.
 *
 * `to` turns it into a link with the same press, for an action that opens another screen
 * ("Criar conta" on the landing): a link opens in a new tab and is listed among the links.
 */
export function PressButton({
  type = 'button',
  to,
  children,
  ...rest
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'className'> & {
  type?: 'button' | 'submit'
  to?: string
  children: ReactNode
}) {
  if (to) {
    return (
      <Link to={to} className="fr-press">
        {children}
      </Link>
    )
  }
  return (
    <button type={type} className="fr-press" {...rest}>
      {children}
    </button>
  )
}
