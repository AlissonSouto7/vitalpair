import { Magnet } from './Magnet'
import type { MagnetKind } from './magnets'
import { lean } from './tilt'

export interface PaperLine {
  label: string
  value: string
  /** Written just now: the line animates in so the eye finds what changed. */
  fresh?: boolean
}

/**
 * A sheet of lined paper: every list on the fridge.
 *
 * What adds up sits on the right; the total goes under the lines in pen red, apart from what
 * it adds up. An empty sheet says what to do instead of showing bare lines, which read as a
 * fault.
 */
export function LinedPaper({
  title,
  items,
  total,
  empty,
  magnet = 'watermelon',
  tilt,
}: {
  title: string
  items: PaperLine[]
  /** Left and right of the pen line, for example ["deu 841", "cabem 824"]. */
  total?: [string, string]
  empty?: string
  magnet?: MagnetKind
  tilt?: number
}) {
  return (
    <div className="fr-held fr-paper" style={lean(tilt ?? -1.6)}>
      <Magnet kind={magnet} />
      <h2>{title}</h2>
      <ul>
        {items.length === 0 && empty ? (
          <li className="fr-empty">{empty}</li>
        ) : (
          items.map((line, i) => (
            <li key={`${line.label}-${i}`} className={line.fresh ? 'fr-new' : undefined}>
              <span>{line.label}</span>
              <b>{line.value}</b>
            </li>
          ))
        )}
      </ul>
      {total && (
        <p className="fr-sum">
          <span>{total[0]}</span>
          <b>{total[1]}</b>
        </p>
      )}
    </div>
  )
}
