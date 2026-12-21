import type { ReactNode } from 'react'

import './tilt'

/**
 * The door every piece sits on. The fridge's colours exist only inside it, so a screen that
 * moves to the fridge does it by wrapping itself here, and the screens that have not moved
 * keep the old palette untouched. The dark theme follows the `.dark` class on <html>.
 */
export function FridgeSurface({
  className = '',
  children,
}: {
  className?: string
  children: ReactNode
}) {
  return <div className={`fr-surface ${className}`}>{children}</div>
}
