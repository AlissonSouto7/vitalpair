import type { ButtonHTMLAttributes, ReactNode } from 'react'

import './tilt'

/** The paper tag hanging from a handle: the button that opens something, a door or a panel. */
export function HangTag({
  type = 'button',
  children,
  ...rest
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'className'> & {
  type?: 'button' | 'submit'
  children: ReactNode
}) {
  return (
    <button type={type} className="fr-tag" {...rest}>
      {children}
    </button>
  )
}
