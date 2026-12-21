import type { ReactNode } from 'react'

import { Magnet } from './Magnet'
import type { MagnetKind } from './magnets'
import { lean } from './tilt'

/**
 * A note stuck to the door: anything one person says to the other.
 *
 * Yellow is the partner's, pink is yours, white is the fridge's own voice (a notice, an
 * error, an empty state). The colour is backed by the signature, so whose note it is can be
 * told without telling the colours apart.
 */
export function Note({
  tone = 'fridge',
  signature,
  magnet = tone === 'partner' ? 'lime' : tone === 'mine' ? 'heart' : 'tile',
  tilt,
  children,
}: {
  tone?: 'partner' | 'mine' | 'fridge'
  signature?: string
  magnet?: MagnetKind
  tilt?: number
  children: ReactNode
}) {
  return (
    <div className={`fr-held fr-note fr-note--${tone}`} style={lean(tilt)}>
      <Magnet kind={magnet} />
      {children}
      {signature && <cite>{signature}</cite>}
    </div>
  )
}
