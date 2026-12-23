import { useQuery } from '@tanstack/react-query'
import { useCallback, useSyncExternalStore } from 'react'

import { pairQueries } from '@/features/pair/queries'

/**
 * The first name of whoever sent an invite, for the screens that say "Aceitando o convite de
 * Alisson". Null while it loads, when there is no code, or when the code is unknown: the
 * screens then say "um convite" rather than show a name they cannot vouch for.
 *
 * Shares the cache with the invite door, so arriving from it costs no second request.
 */
export function useInviterName(code: string | null): string | null {
  const preview = useQuery({ ...pairQueries.invitePreview(code ?? ''), enabled: !!code })
  return preview.data?.inviterName ?? null
}

/**
 * Seconds left until a moment, for the "Tente em 0:42" button.
 *
 * Read from the clock rather than counted down in state, so the first value is right the
 * moment `until` changes and a slow tab cannot drift: the clock is the external store, and
 * the component renders once a second while there is something to count.
 *
 * @param until epoch milliseconds, or null for no countdown
 */
export function useSecondsLeft(until: number | null): number {
  const subscribe = useCallback(
    (notify: () => void) => {
      if (!until) return () => undefined
      const id = setInterval(notify, 250)
      return () => clearInterval(id)
    },
    [until],
  )
  return useSyncExternalStore(subscribe, () =>
    until ? Math.max(0, Math.ceil((until - Date.now()) / 1000)) : 0,
  )
}

/** 42 -> "0:42", 75 -> "1:15". */
export const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
