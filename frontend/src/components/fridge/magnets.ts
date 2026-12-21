/**
 * The magnet drawings, on a 64 by 64 grid.
 *
 * They hold papers to the door and they are also the badges a person earns: the same object
 * doing both jobs is what keeps the door from filling up with icons of different kinds.
 *
 * Kept apart from the component that renders them, because a module exporting both a
 * component and data breaks hot reload.
 */
export const MAGNETS = {
  watermelon:
    '<g transform="rotate(-16 32 30)"><path d="M4 18h56c0 18-12 32-28 32S4 36 4 18z" fill="#3f7d3a"/><path d="M9 18h46c-1 15-11 26-23 26S10 33 9 18z" fill="#eef3d8"/><path d="M13 18h38c-1 12-9 22-19 22s-18-10-19-22z" fill="#d8453a"/><path d="M22 24l2 4M32 26v4M42 24l-2 4M27 32l1 3M37 32l-1 3" stroke="#2a1b16" stroke-width="3" stroke-linecap="round"/></g>',
  pineapple:
    '<path d="M32 20C28 12 22 8 16 8c2 6 6 11 12 13-6-1-10 0-13 3 6 2 12 2 17-1 5 3 11 3 17 1-3-3-7-4-13-3 6-2 10-7 12-13-6 0-12 4-16 12z" fill="#3f7d3a"/><ellipse cx="32" cy="41" rx="15" ry="19" fill="#e8ae35"/><path d="M20 32l24 20M18 42l18 16M26 24l20 18M44 32L20 52M46 42L28 58M38 24L18 40" stroke="#b67a18" stroke-width="2"/>',
  lime: '<circle cx="32" cy="33" r="24" fill="#5b9a3f"/><circle cx="32" cy="33" r="20" fill="#eef3cf"/><g fill="#a9c94c"><path d="M32 31V16a17 17 0 0111 5zM34 32l11-10a17 17 0 014 10zM34 35h15a17 17 0 01-5 11zM32 37l10 10a17 17 0 01-10 3zM30 36v14a17 17 0 01-11-4zM29 34L18 45a17 17 0 01-3-11zM29 32H15a17 17 0 015-11zM30 30L21 20a17 17 0 019-4z"/></g>',
  heart:
    '<path d="M32 56C14 44 7 34 7 24c0-8 6-14 13-14 5 0 9 3 12 7 3-4 7-7 12-7 7 0 13 6 13 14 0 10-7 20-25 32z" fill="#c8452f"/><path d="M15 24c0-4 3-7 6-7" stroke="#f0a497" stroke-width="4" stroke-linecap="round" fill="none"/>',
  tile: '<rect x="8" y="8" width="48" height="48" rx="3" fill="#f7f6ee"/><g fill="none" stroke="#2f6f95" stroke-width="3"><path d="M32 14c6 8 10 12 18 18-8 6-12 10-18 18-6-8-10-12-18-18 8-6 12-10 18-18z"/><circle cx="32" cy="32" r="5"/></g><g fill="#2f6f95"><path d="M8 8h11a11 11 0 01-11 11zM56 8v11a11 11 0 01-11-11zM56 56H45a11 11 0 0111-11zM8 56V45a11 11 0 0111 11z"/></g>',
  sneaker:
    '<path d="M8 26c6 4 12 3 16-4l5-2c4 9 12 15 26 17 3 1 4 4 4 8H6c-1-8 0-14 2-19z" fill="#2f6f95"/><path d="M5 44h55v4c0 2-1 3-3 3H8c-2 0-3-1-3-3z" fill="#fff"/><path d="M28 30l6-4M33 35l6-4M39 38l5-4" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M8 26c-1 5 0 9 2 12" stroke="#1d4f70" stroke-width="3" fill="none" stroke-linecap="round"/>',
  plate:
    '<circle cx="32" cy="33" r="24" fill="#fff"/><circle cx="32" cy="33" r="17" fill="#e6ecee"/><path d="M22 34c0-7 7-10 13-8 6 3 5 11 0 14-6 2-13 0-13-6z" fill="#d98f3a"/><path d="M34 40c4-4 9-2 10 0-2 4-6 6-10 6z" fill="#5d9a45"/>',
  flame:
    '<path d="M32 58c-13 0-20-8-20-19 0-12 10-16 12-31 10 5 15 14 15 22 3-1 5-4 6-7 4 5 7 10 7 17 0 11-8 18-20 18z" fill="#e0762a"/><path d="M32 58c-7 0-11-4-11-10 0-7 6-10 8-17 7 5 14 10 14 18 0 6-4 9-11 9z" fill="#f7cf58"/>',
} as const

export type MagnetKind = keyof typeof MAGNETS
