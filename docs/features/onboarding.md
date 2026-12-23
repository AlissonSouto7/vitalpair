# Feature: onboarding

- **Status**: shipped
- **Owner**: @AlissonSouto7
- **Last updated**: 2026-12-22

## What it is and where it lives

The questions that turn a fresh account into a usable one: the goal, the body, the routine,
the target that follows, and who the person plays with. Without it the dashboard has no
calorie target and no goal. The screen design and why it looks this way:
[docs/design/screens/onboarding.md](../design/screens/onboarding.md).

|                   |                                                                                           |
| ----------------- | ----------------------------------------------------------------------------------------- |
| Frontend route    | `/onboarding`                                                                             |
| Who can access it | any signed-in account; `RequireOnboarding` sends people here while `profile.goal` is null |
| Frontend package  | `frontend/src/features/onboarding`                                                        |
| Backend           | no package of its own: it calls the endpoints below                                       |
| i18n namespace    | `onboarding`                                                                              |

## Architecture

| Piece                | File                                                                                 |
| -------------------- | ------------------------------------------------------------------------------------ |
| Page and flow        | `OnboardingPage.tsx`: waits for the profile and the pair, owns the form and the step |
| Order of the screens | `steps.ts` (`buildSteps`), the only place that decides it                            |
| Form schema          | `onboardingForm.ts`, built on the profile's schema                                   |
| Screens              | `QuestionSteps.tsx`, `ResultStep.tsx`, `PairStep.tsx`, `InviteStep.tsx`              |
| Frame                | `OnboardingShell.tsx`: name, step dots, "Sair", focus on each new title              |

### Endpoints it calls

| Method | Path                       | When                                                         |
| ------ | -------------------------- | ------------------------------------------------------------ |
| GET    | `/api/v1/users/me`         | On entry, for the name from sign-up                          |
| GET    | `/api/v1/pair`             | On entry: `ACTIVE` means the person opens on the pair screen |
| GET    | `/api/v1/season`           | On the pair screen: day, scores, days left, current stake    |
| PUT    | `/api/v1/season/stake`     | Leaving the pair screen, when the stake changed              |
| PUT    | `/api/v1/users/me`         | Choosing the routine: the whole profile in one request       |
| GET    | `/api/v1/users/me/tdee`    | Right after, for the target                                  |
| POST   | `/api/v1/pair/join/{code}` | Somebody alone typing a code on the last screen              |
| POST   | `/api/v1/auth/refresh`     | After joining, because the token carries the pair            |
| POST   | `/api/v1/auth/logout`      | "Sair"                                                       |

## Business rules

| #    | Rule                                                                                                  | Why                                                                                                                                       |
| ---- | ----------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| O-1  | The profile is sent once, when the routine is chosen                                                  | Saving screen by screen would leave an account half described if somebody closed the tab in the middle                                    |
| O-2  | Going back keeps what was typed                                                                       | The form is owned by the page, not by the screens                                                                                         |
| O-3  | Each typed answer says what is wrong next to the field, and the screen does not move on               | A banner saying "fill everything in" does not say what is missing                                                                         |
| O-4  | A birth date in the future cannot be typed (`max` is today)                                           | The browser refuses it before the form has to. No minimum age: the backend has none                                                       |
| O-5  | The name is never asked; it comes from sign-up                                                        | Asking again ten seconds after sign-up was the first thing the old flow did                                                               |
| O-6  | The target weight is asked only for a weight goal, and can be skipped                                 | "Manter" and "fôlego" have no target, and not everybody wants to name a number                                                            |
| O-7  | A target that contradicts the goal is refused on its own screen, naming today's weight                | The server refuses it too; this is the same warning before the round trip                                                                 |
| O-8  | Somebody already in a pair opens on it and is never asked who they play with                          | The invite joins the pair at the first sign-in, before the onboarding; the old flow asked again and offered a code field                  |
| O-9  | The stake is saved to the season; keeping the season's stake, or the untouched default, sends nothing | The old flow asked for it and threw it away. Writing the default's translation would store it as though somebody had typed it (season.md) |
| O-10 | Somebody alone can open the app without a pair, and gets the invite link to send                      | Most people arrive alone. Requiring a pair would end the sign-up for everybody who came to try it                                         |
| O-11 | The order of screens is decided once, on entry                                                        | Joining with a code on the last screen must not move the screens already answered                                                         |

## Tests

| Test                                 | Type | Risk it covers                                                                                                                                                                                                                                                                                                                 |
| ------------------------------------ | ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `steps.test.ts` (4 cases)            | unit | The order for each path, the target screen only for a weight goal, the link replaced by the stake after a join                                                                                                                                                                                                                 |
| `OnboardingPage.test.tsx` (19 cases) | unit | The name sent from sign-up and numbers as numbers, every field error, the skip, going back, a failed target with retry, the code checks and a 404, joining and the session renewed, "Sair", the invited path, the stake saved, written, kept (nothing sent), the untouched default in English (nothing sent) and a failed save |
| `controls.test.tsx`                  | unit | The pieces added for this screen: the sticker's hint, the field's unit, the step dots                                                                                                                                                                                                                                          |
| `e2e/onboarding.spec.ts` (2 cases)   | e2e  | Somebody alone, on a 390 px phone, from sign-up to the dashboard with a target, nothing running off the side; an impossible weight refused                                                                                                                                                                                     |
| `e2e/entry.spec.ts`, the invite case | e2e  | The invited person opens on the pair, picks a stake, and the season holds it                                                                                                                                                                                                                                                   |

```bash
npm --prefix frontend exec -- vitest run src/features/onboarding src/components/fridge
npm --prefix frontend exec -- playwright test onboarding entry
```

### What is not covered

- **The whole flow by keyboard only.** Each screen submits on Enter and choices are buttons, but
  no test walks it without a mouse.
- **The share sheet.** "Mandar pelo celular" appears only where `navigator.share` exists; no
  test runs on a device that has it.
- **Joining with a code in a real browser.** The component test covers it; `e2e/pair.spec.ts`
  covers joining from the pair screen.
- **The calculation itself.** Covered on the backend (`TdeeService`); the screen shows what the
  server returns.

## Known debt

| Item                                                                  | Impact                                                                                                      |
| --------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| The season starts on the day the pair was created, not when it formed | An invited person can open on "Dia 12 de 30". The screen tells the truth; whether the rule is right is open |
| Server error messages are Portuguese                                  | A code refused for a reason other than 404 shows the server's text in pt to every language                  |
