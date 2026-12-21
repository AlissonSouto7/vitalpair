import './tilt'

/** Each digit leans a little its own way, in a fixed pattern so a number never jumps. */
const LEAN = [-5, 3, -2]

/**
 * A score spelled in plastic fridge-letter magnets.
 *
 * Points only. Never calories, never weight: if magnets meant only the score, the score can
 * be recognised from across the room, which is the whole point of putting it on the door.
 *
 * Read as one image with one name. Each digit is its own magnet, but "one, four, five" is
 * not the score.
 *
 * @param offset shifts the colour sequence, so two numbers side by side do not match
 */
export function MagnetNumber({
  value,
  label,
  size = 'lg',
  offset = 0,
}: {
  value: number
  label?: string
  size?: 'lg' | 'sm'
  offset?: number
}) {
  // Points are counted, never measured: a fraction or a negative here is a caller's bug,
  // and there is no minus-sign magnet on anybody's fridge.
  const n = Math.max(0, Math.trunc(value))
  return (
    <span
      className={`fr-digits${size === 'sm' ? ' fr-digits--sm' : ''}`}
      role="img"
      aria-label={label ?? String(n)}
    >
      {String(n)
        .split('')
        .map((d, i) => (
          <b
            key={i}
            aria-hidden="true"
            className={`fr-m${(i + offset) % 4}`}
            style={{ '--r': `${LEAN[i % 3]}deg` } as React.CSSProperties}
          >
            {d}
          </b>
        ))}
    </span>
  )
}
