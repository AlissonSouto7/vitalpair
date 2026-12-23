# Feature: landing

- **Status**: shipped
- **Owner**: @AlissonSouto7
- **Last updated**: 2026-12-23

## What it is and where it lives

The public page that explains the product to a stranger and sends them to sign up or sign in.
The screen design and why it looks this way: [docs/design/screens/landing.md](../design/screens/landing.md).

|                   |                                                                        |
| ----------------- | ---------------------------------------------------------------------- |
| Frontend routes   | `/` for visitors (signed in, it redirects to `/dashboard`), `/landing` |
| Who can access it | anyone                                                                 |
| Frontend package  | `frontend/src/features/landing`                                        |
| Backend           | none: it calls no endpoint                                             |
| i18n namespace    | `landing`                                                              |

## Architecture

| Piece                 | File                                                                       |
| --------------------- | -------------------------------------------------------------------------- |
| Page                  | `LandingPage.tsx`                                                          |
| Top and example board | `Hero.tsx`                                                                 |
| The other bands       | `sections.tsx`: bar, how it works, points, price, questions, closing, foot |
| Numbers it states     | `facts.ts`, the only place the page keeps them                             |
| Layout                | `landing.css`                                                              |

## Business rules

| #   | Rule                                                                                 | Why                                                                                                                                   |
| --- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| L-1 | Every claim is something the app does today                                          | The page before this one promised a live scoreboard, a barcode reader, free meal photos and a 7-day bonus of 80; none of it was true  |
| L-2 | Points, streak and challenge values come from `facts.ts`, which mirrors the backend  | One change in the game changes one file and every language. The mirror is by hand: `facts.ts` names the backend constants it copies   |
| L-3 | The example board scores the first meal and the first workout once                   | It is the rule people get wrong, and the backend applies it (`GamificationEventListener`)                                             |
| L-4 | The paid plan shows no price and says it is not on sale                              | No price has been decided and there is no checkout. The page states the number before anyone is charged                               |
| L-5 | "What does the other person see" answers from the API: logs and points, never weight | The partner gets the feed and the day's calories (`PartnerResponse`); weight is only on `/users/me` and `/progress`, the caller's own |
| L-6 | Every way in is a link: `/register` and `/login`                                     | Opening another screen is navigation; links open in a new tab and are listed by screen readers                                        |

## Tests

| Test                                     | Type | Risk it covers                                                                                                                                                            |
| ---------------------------------------- | ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `LandingPage.test.tsx` (6 cases)         | unit | The board's once-a-day rule, passing the other person and reset; every sign-up and sign-in target; the old false promises kept out; the points stated; switching language |
| `controls.test.tsx`, PressButton as link | unit | The piece added for the page                                                                                                                                              |
| `e2e/landing.spec.ts` (5 cases)          | e2e  | The headings in order, the board in a real browser, anchors landing below the sticky bar, a 390 px phone with no overflow and the way in on top, sign-up opening the form |

```bash
npm --prefix frontend exec -- vitest run src/features/landing src/components/fridge
npm --prefix frontend exec -- playwright test landing --no-deps   # backend not needed
```

### What is not covered

- **`facts.ts` against the backend.** Nothing fails if the backend changes a point value and
  `facts.ts` does not follow.
- **Search engines.** No pre-rendering, no meta description per language, no structured data
  (milestone M7).
- **Keyboard-only walk through the board.** The cards are buttons; no test drives them by keyboard.

## Known debt

| Item                                         | Impact                                                    |
| -------------------------------------------- | --------------------------------------------------------- |
| The price is missing                         | Visitors who want to know the cost leave without it (L-4) |
| `facts.ts` is a hand copy of backend numbers | A change in the game can leave the page wrong (L-2)       |
