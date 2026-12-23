import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'

import { lean } from './tilt'

/**
 * The paper tag hanging from a handle: the button that opens something, a door or a panel.
 *
 * `hint` is the small line under the words ("Já tenho conta" / "entrar"): what happens when
 * it is pulled. `to` turns it into a link, because opening another screen is navigation and a
 * link is what opens in a new tab and shows up in a screen reader's list of links. Pink is
 * the tag that carries the visitor's own choice, the way a pink note is theirs.
 */
export function HangTag({
  type = 'button',
  to,
  hint,
  tone = 'paper',
  tilt = 3,
  children,
  ...rest
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'className'> & {
  type?: 'button' | 'submit'
  to?: string
  hint?: ReactNode
  tone?: 'paper' | 'mine'
  tilt?: number
  children: ReactNode
}) {
  const className = `fr-tag${tone === 'mine' ? ' fr-tag--mine' : ''}`
  // The space keeps the two lines apart in the accessible name: without it a screen reader
  // reads "Já tenho contaentrar".
  const body = (
    <>
      {children}
      {hint && (
        <>
          {' '}
          <small>{hint}</small>
        </>
      )}
    </>
  )
  if (to) {
    return (
      <Link to={to} className={className} style={lean(tilt)}>
        {body}
      </Link>
    )
  }
  return (
    <button type={type} className={className} style={lean(tilt)} {...rest}>
      {body}
    </button>
  )
}
