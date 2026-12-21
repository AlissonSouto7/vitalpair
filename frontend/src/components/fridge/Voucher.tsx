import { lean } from './tilt'

/** The coupon on the door: what is at stake this season, in the pair's own words. */
export function Voucher({
  title,
  detail,
  tilt = 2.5,
}: {
  title: string
  detail: string
  tilt?: number
}) {
  return (
    <div className="fr-held fr-voucher" style={lean(tilt)}>
      <b>{title}</b>
      <span>{detail}</span>
    </div>
  )
}
