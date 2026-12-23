# Screen: onboarding

The questions a new account answers before the app makes sense. Proposals and the one chosen:
[artifact](https://claude.ai/artifact/MWANvYZZdKGjw4HZuxGp3x) (owner access).

## Decision (2026-12-22)

**A, "Uma por vez", with C's opening.** One question per screen, big choices, and tapping a
choice moves on by itself. Somebody who arrived through an invite is already in the pair when
they get here, so they open on it (C, "Dupla primeiro"): who they play with, the day of the
season and what it is worth. Then the questions, then the target.

Why: it is the same one-question-at-a-time pattern chosen for logging food, it works with one
thumb on a phone, and it needs no new endpoint. The opening puts the inviter first because the
invite is what brings new people in.

Rejected: B (one form with a live target: needed a preview endpoint, long on a phone) and D (a
thread of notes: more reading, a narrow column on desktop). C as a whole was rejected for
somebody alone, who would open on a question they cannot answer yet.

Rules that hold for every path:

- The name comes from sign-up and is never asked again.
- Somebody already in a pair is never asked who they play with.
- The stake appears only with a pair, and is saved to the season.
- Somebody alone gets the invite link at the end, and can open the app without a pair.
- There is a way out ("Sair") on every screen.

## Layout

One column, at most 560 px wide, centred on the door at every width. The row on top holds the
name, the step dots and "Sair"; the action is pinned to the bottom of the screen. Built from
the fridge pieces only: `features/onboarding/onboarding.css` lays them out.

| Path                   | Screens                                                                   |
| ---------------------- | ------------------------------------------------------------------------- |
| Arrived through invite | pair and stake, goal, weight, target, height, birth, sex, routine, target |
| Alone                  | goal, weight, target, height, birth, sex, routine, target, invite link    |
| Alone, joins with code | the invite link is replaced by the pair and stake screen                  |

The target weight screen appears only for "Perder peso" and "Ganhar massa", and can be skipped.

## Copy

Two people of any kind, never a couple. Short sentences, no "Bora". Texts live in
`frontend/src/locales/onboarding.ts` in four languages.

## Changed while building

- **The calories are a tape, not magnet numbers.** The proposal showed "1432" in magnets; on
  this door magnets mean points only ([README](../README.md)). The title's second tape reads
  "1.432 kcal por dia".
- **"Placar de 30 dias, começa hoje" became the season's real day.** A season starts when the
  pair was created, which is the inviter's sign-up, so "day 1" is not a given. The opening reads
  "Dia 3 de 30 da temporada" from `GET /season`, and the voucher says how many days are left.
- **The opening keeps the single column on desktop.** C showed the inviter's note on a left door;
  it stayed a single column like every other screen.
- **"Mandar pelo celular" shows only where the device can share.** Desktop browsers without the
  share sheet get "Copiar link" alone.
