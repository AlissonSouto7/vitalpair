import './fonts'
import './fridge.css'

/**
 * How far a piece of paper may lean, as a CSS angle.
 *
 * The rule is "crooked enough to look stuck on by hand, never enough to tire the reader":
 * three degrees either way. It lives here rather than only in the guide, because a -8 on a
 * new screen would pass review with nobody measuring it.
 *
 * Every piece imports this module, which is also why the fonts and the stylesheet are pulled
 * in from here: the fridge's styles arrive with the first piece a screen uses, and a screen
 * that uses none downloads none of them.
 */
export function tilt(degrees: number | undefined): string {
  const d = Math.max(-3, Math.min(3, degrees ?? 0))
  return `${d}deg`
}

/** The style object a held piece needs: its lean as a custom property. */
export const lean = (degrees: number | undefined) =>
  ({ '--r': tilt(degrees) }) as React.CSSProperties
