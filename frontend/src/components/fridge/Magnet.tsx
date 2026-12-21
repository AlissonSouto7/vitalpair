import { MAGNETS, type MagnetKind } from './magnets'

import './tilt'

/**
 * One fridge magnet.
 *
 * Decorative when it holds a paper, so hidden from screen readers by default. When it is a
 * badge, `label` names it and the magnet becomes an image with that name; `earned={false}`
 * greys it out as the one still to win.
 *
 * The drawings are fixed strings from magnets.ts, never user input, which is what makes
 * setting them as markup safe.
 */
export function Magnet({
  kind,
  size = 54,
  label,
  earned = true,
}: {
  kind: MagnetKind
  size?: number
  label?: string
  earned?: boolean
}) {
  return (
    <svg
      className="fr-magnet"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      style={earned ? undefined : { filter: 'grayscale(1) brightness(1.2)', opacity: 0.42 }}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      dangerouslySetInnerHTML={{ __html: MAGNETS[kind] }}
    />
  )
}
