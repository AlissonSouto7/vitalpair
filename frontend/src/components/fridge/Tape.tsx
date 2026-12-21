import { Children, Fragment, type ReactNode } from 'react'

import './tilt'

/**
 * A strip of label-maker tape: the situation in one sentence.
 *
 * Three tones and no more. Black states a fact, red asks for an action, green celebrates.
 * A tone is never decoration: a red tape that does not ask for something is a false alarm.
 */
export function Tape({
  tone = 'fact',
  print = false,
  children,
}: {
  tone?: 'fact' | 'act' | 'cheer'
  print?: boolean
  children: ReactNode
}) {
  return (
    <span
      className={`fr-tape${tone === 'fact' ? '' : ` fr-tape--${tone}`}${print ? ' fr-print' : ''}`}
    >
      {children}
    </span>
  )
}

/**
 * The title of a screen, made of one or two tapes.
 *
 * It is the heading because it is what people read first on a fridge door. The tapes look
 * like separate strips, so a full stop the eye never sees sits between them: without it a
 * screen reader runs "Leo is 15 ahead" straight into "one workout ties it".
 */
export function TapeTitle({ level = 1, children }: { level?: 1 | 2; children: ReactNode }) {
  const Heading = level === 1 ? 'h1' : 'h2'
  const tapes = Children.toArray(children)
  return (
    <Heading className="fr-tapes">
      {tapes.map((tape, i) => (
        <Fragment key={i}>
          {tape}
          {i < tapes.length - 1 && <span className="fr-sr">. </span>}
        </Fragment>
      ))}
    </Heading>
  )
}
