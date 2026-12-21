import { useEffect, useRef, useState } from 'react'

import { Magnet } from './Magnet'
import { lean } from './tilt'

const FALL_MS = 750

/**
 * A flyer with tear-off strips: a choice that is made once a day, like the day's workout.
 *
 * The strip falls before the choice is reported, so the person sees their gesture work; the
 * caller hears about it when the strip has gone. Once one is falling, the others are locked,
 * so two quick taps cannot log two workouts. With reduced motion the strip leaves at once.
 *
 * @param taken the strip already torn today: its place is left empty and the rest are locked
 */
export function TearOff({
  title,
  text,
  options,
  taken,
  onTear,
  tilt = 1.8,
}: {
  title: string
  text?: string
  options: { value: string; label: string }[]
  taken?: string
  onTear: (value: string) => void
  tilt?: number
}) {
  const [falling, setFalling] = useState<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const tear = (value: string) => {
    if (falling || taken) return
    setFalling(value)
    const calm =
      typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
    timer.current = setTimeout(() => onTear(value), calm ? 0 : FALL_MS)
  }

  return (
    <div className="fr-held fr-flyer" style={lean(tilt)}>
      <Magnet kind="sneaker" />
      <h2>{title}</h2>
      {text && <p>{text}</p>}
      <div className="fr-strips">
        {options.map((o) =>
          o.value === taken ? (
            <span key={o.value} className="fr-gap" />
          ) : (
            <button
              key={o.value}
              type="button"
              className={falling === o.value ? 'fr-rip' : undefined}
              disabled={Boolean(taken) || (falling !== null && falling !== o.value)}
              onClick={() => tear(o.value)}
            >
              <span>{o.label}</span>
            </button>
          ),
        )}
      </div>
    </div>
  )
}
