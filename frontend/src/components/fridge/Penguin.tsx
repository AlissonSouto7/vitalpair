import { useTranslation } from 'react-i18next'

import { lean } from './tilt'

/**
 * The penguin magnet every Brazilian fridge had. Pure warmth: it carries no information, so
 * a screen uses it at most once and never to say something.
 */
export function Penguin({ size = 104, tilt = -3 }: { size?: number; tilt?: number }) {
  const { t } = useTranslation()
  return (
    <svg
      className="fr-held fr-magnet"
      style={lean(tilt)}
      width={size}
      viewBox="0 0 120 170"
      role="img"
      aria-label={t('fridge.penguin')}
    >
      <path
        d="M60 8c26 0 34 22 34 42 10 18 16 40 14 62-2 26-20 46-48 46S14 138 12 112c-2-22 4-44 14-62C26 30 34 8 60 8z"
        fill="#22272b"
      />
      <path
        d="M60 26c14 0 22 10 22 24 8 16 12 34 10 54-2 22-14 40-32 40s-30-18-32-40c-2-20 2-38 10-54 0-14 8-24 22-24z"
        fill="#fbfaf5"
      />
      <path d="M60 26c8 0 14 3 18 9-10-2-14 4-18 10-4-6-8-12-18-10 4-6 10-9 18-9z" fill="#22272b" />
      <circle cx="48" cy="44" r="4" fill="#22272b" />
      <circle cx="72" cy="44" r="4" fill="#22272b" />
      <path d="M50 53c6-5 14-5 20 0-3 7-7 11-10 11s-7-4-10-11z" fill="#ef9a2d" />
      <path d="M60 76l-16-8v18zM60 76l16-8v18z" fill="#c8452f" />
      <circle cx="60" cy="77" r="4" fill="#9e2f1e" />
      <path
        d="M34 152c-10 0-16 5-16 11h34c0-7-7-11-18-11zM86 152c10 0 16 5 16 11H68c0-7 7-11 18-11z"
        fill="#ef9a2d"
      />
    </svg>
  )
}
