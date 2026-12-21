# Feature: gamification

- **Status**: shipped
- **Owner**: @AlissonSouto7
- **Last updated**: 2026-12-21

## What it is and where it lives

The points, the streaks, the badges, the level and the weekly scoreboard. Almost
nothing here is triggered by a request: the feature listens for meals, activities
and pair formation, and reacts. That is why the endpoints are all reads.

The one thing another feature calls directly is `AwardPointsUseCase`, which the
mission reward uses. It exists as a port because there is now a second place that
grants points, and the architecture rule forbids one feature reaching into
another's service.

|                   |                                                                    |
| ----------------- | ------------------------------------------------------------------ |
| Frontend route    | `/gamification`, plus the scoreboard and the level on `/dashboard` |
| Who can access it | authenticated user                                                 |
| Backend package   | `com.aps.vitalpair.gamification` (49 classes, 1,674 lines)         |
| Feature flag      | none                                                               |

## Architecture

| Layer          | Files                                                                                                          |
| -------------- | -------------------------------------------------------------------------------------------------------------- |
| Controller     | `gamification/infrastructure/web/GamificationController.java`                                                  |
| Listener       | `gamification/application/listener/GamificationEventListener.java`                                             |
| Services       | `StreakService`, `CompetitionService`, `BadgeService`                                                          |
| Output ports   | `UserStreakRepositoryPort`, `CompetitionScoreRepositoryPort`, `BadgeRepositoryPort`, `UserBadgeRepositoryPort` |
| Depends on     | `season`'s `RecordPointUseCase`, `notification`'s `CreateNotificationUseCase`, `pair`'s `PairRepositoryPort`   |
| Frontend page  | `GamificationPage.tsx`                                                                                         |
| i18n namespace | `gamification`                                                                                                 |

### Endpoints

All reads, all authenticated.

| Method | Path                                  | Action                                                                          |
| ------ | ------------------------------------- | ------------------------------------------------------------------------------- |
| GET    | `/api/v1/gamification/streaks`        | The caller's streaks, one per type                                              |
| GET    | `/api/v1/gamification/competition`    | This week's scoreboard for the pair, and up to twelve closed weeks in `history` |
| GET    | `/api/v1/gamification/badges`         | Badges the caller has earned                                                    |
| GET    | `/api/v1/gamification/badges/catalog` | Every badge that exists                                                         |
| GET    | `/api/v1/gamification/level`          | The caller's level and what is left                                             |

The level endpoint is the only read that owns no table: it sums `point_events`,
which belongs to `season`.

### Events

Consumed, all `@TransactionalEventListener(AFTER_COMMIT)` with `REQUIRES_NEW`:

| Event                 | Published by | Effect                                                |
| --------------------- | ------------ | ----------------------------------------------------- |
| `MealLoggedEvent`     | `nutrition`  | `FIRST_MEAL` badge, streak `NUTRITION_LOG`, 10 points |
| `ActivityLoggedEvent` | `activity`   | `FIRST_ACTIVITY` badge, streak `ACTIVITY`, 15 points  |
| `PairFormedEvent`     | `pair`       | `PAIR_FORMED` badge for both members                  |

Nothing is published back. The feature's only outbound effects are a notification
and a ledger write.

### Data

The level has no table of its own: it is `Level.of(sum(point_events.points))` for
the caller, and `point_events` belongs to `season`.

| Table                | Created in                    | Notes                                                                                    |
| -------------------- | ----------------------------- | ---------------------------------------------------------------------------------------- |
| `user_streaks`       | `V4__create_gamification.sql` | `UNIQUE (user_id, type)`, `type IN ('NUTRITION_LOG','ACTIVITY')`                         |
| `competition_scores` | `V4`                          | `UNIQUE (tenant_id, week_start)`, `winner_id` FK to `users`                              |
| `badges`             | `V6__create_badges.sql`       | Global catalogue: five rows from V6, four weight ones from V34                           |
| `user_badges`        | `V6`                          | `UNIQUE (user_id, badge_id)`, which is what makes awarding idempotent                    |
| badge text           | `V12__rebrand_badge_text.sql` | A separate migration because V6 had already run and an applied migration is never edited |

## Business rules

| #    | Rule                                                                                          | Why                                                                                                                                                                                                                                                                                |
| ---- | --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R-1  | A meal is 10 points, an activity 15                                                           | Activity is harder to do than to log                                                                                                                                                                                                                                               |
| R-2  | Only the **first** record of a type per day scores                                            | Otherwise logging breakfast ten times farms points. This is the only defence against that, and it lives in `StreakService.registerActivity` returning empty when the day has already counted                                                                                       |
| R-3  | A backdated record never scores                                                               | Same guard, same line: `!date.isAfter(last)` covers both today and any earlier date                                                                                                                                                                                                |
| R-4  | A streak continues only on the immediately following day; any larger gap resets it to 1       | That is what a streak means                                                                                                                                                                                                                                                        |
| R-5  | The longest streak never decreases                                                            | It is a personal record, not a current state                                                                                                                                                                                                                                       |
| R-6  | Every seventh consecutive day is worth 50 extra points                                        | It is a modulo, not a threshold, so it fires at 7, 14, 21 and onward                                                                                                                                                                                                               |
| R-7  | Badges are idempotent: awarding one already held does nothing                                 | Enforced twice, in the service and by `UNIQUE (user_id, badge_id)`                                                                                                                                                                                                                 |
| R-8  | An unknown badge code is a no-op, not an exception                                            | A typo in a code must not fail the listener and lose the whole award                                                                                                                                                                                                               |
| R-9  | The week runs Monday to Sunday                                                                | `TemporalAdjusters.previousOrSame(MONDAY)`, matching the season and the plans                                                                                                                                                                                                      |
| R-10 | A tie has no weekly winner: `winner_id` stays null                                            | There is no tie-break, and inventing one would be arbitrary                                                                                                                                                                                                                        |
| R-11 | The scoreboard and the ledger are written at the same point, in the same order                | The season screen never reads the scoreboard; it re-sums `point_events`. The two must agree, which is only true if they are written together                                                                                                                                       |
| R-12 | The overtake notification fires on the transition only, and goes to the person who was passed | Notifying on every point would be noise; notifying the person who moved ahead would be pointless                                                                                                                                                                                   |
| R-13 | A listener failure never rolls back the meal or activity that triggered it                    | `AFTER_COMMIT` with `REQUIRES_NEW`. Losing points is bad; losing the meal the person logged is worse                                                                                                                                                                               |
| R-14 | The level is summed from the whole ledger, with no season and no tenant filter                | It is the effort somebody accumulated. It must not reset when a season closes or when they change partner, which is exactly what the browser-side sum did: it added the current season to the history the API chose to return, so a paginated history would have dropped the level |
| R-15 | The level is computed on read rather than stored in a column                                  | A column would be a second place saying what the ledger already says, and the two would disagree the first time points were granted through a path that forgot to update it. If the sum ever costs, the column is fed from this one point                                          |
| R-16 | The curve is the one that was in the browser, threshold for threshold                         | Moving it to the server must not move anybody's level. The first eight are handmade, because that is where one level to the next is felt; from the ninth it is 1,500 points each                                                                                                   |

## Security findings

### Open

| ID  | Severity      | File                                                             | What happens                                                                                                                                                                                           | Measured impact                                                                                                                                                                                                                                                                                                           | Why it is still open                                                                                                                                                                                                                  |
| --- | ------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| G-1 | Medium        | `CompetitionService#addPoints`, `StreakService#registerActivity` | Both are read-modify-write with no lock and no `@Version`; there is no optimistic locking anywhere in the codebase. In theory two concurrent awards can lose a write, or both pass the once-a-day gate | **Measured and not reproduced.** `ConcurrentScoringIT` fires six meal logs released together by a barrier, asserts the requests really overlapped, and finds exactly 10 points and a ledger that still matches the scoreboard. So the race is real in the code shape and does not materialise under the conditions tested | It is not currently a defect anyone can observe, and the honest fix (an atomic `UPDATE ... SET score = score + ?`, or a unique key on the ledger) is a change to the scoring core. Recorded with the evidence rather than fixed blind |
| G-2 | Low           | `V4`, `V16`                                                      | `points` is a plain `INT` with no `CHECK (points > 0)`, and `addPoints` has no floor                                                                                                                   | Nothing passes a negative today, verified by reading every call site                                                                                                                                                                                                                                                      | A penalty feature or a bug could drive a score negative, and `winnerByLedger` starts from `Long.MIN_VALUE` so it would still crown someone                                                                                            |
| G-3 | Low           | `point_events`                                                   | No unique constraint of any kind, so the ledger has no idempotency key                                                                                                                                 | Any redelivery or duplicate award inflates the season total permanently and undetectably                                                                                                                                                                                                                                  | A natural key on `(tenant_id, user_id, source, occurred_at)` would make `record` idempotent at no cost, given one award per user, source and day. Worth doing                                                                         |
| G-5 | Informational | `CompetitionResponse`                                            | Returns `user1Score`, `user2Score` and a raw `winnerId`, so the client must fetch the pair separately to know which slot it is                                                                         | Not a leak: both users share the tenant and `/api/v1/pair` already exposes those ids                                                                                                                                                                                                                                      | Inconsistent with `SeasonResponse`, which resolves you-versus-rival server side. Worth aligning                                                                                                                                       |

### Verified and fine

| Check                                              | How it was verified                                                                                                                                                                                                                                                                       | Date       |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| Points cannot be farmed by logging repeatedly      | `StreakServiceTest.naoContaDuasVezesNoMesmoDia` (unit) and `ConcurrentScoringIT.severalMealsLoggedAtOnceScoreOnlyOnce` (six overlapping requests, exactly 10 points)                                                                                                                      | 2026-09-06 |
| The ledger agrees with the scoreboard              | `ConcurrentScoringIT.theLedgerStillAgreesWithTheScoreboardAfterConcurrentScoring`                                                                                                                                                                                                         | 2026-09-06 |
| Awarding a badge twice does nothing                | `BadgeServiceTest.awardNaoDuplicaQuandoJaTem` verifies `save` is never called                                                                                                                                                                                                             | 2026-09-06 |
| A listener failure cannot roll back the meal       | Every handler is `AFTER_COMMIT` + `REQUIRES_NEW`; read and confirmed                                                                                                                                                                                                                      | 2026-09-06 |
| No cross-tenant read                               | `TenantIsolationIT` covers the endpoints via the controller's base path                                                                                                                                                                                                                   | 2026-09-06 |
| Reads are scoped                                   | Streak and badge queries filter by `user_id`, which is strictly narrower than `tenant_id`; the scoreboard filters by `tenant_id` taken from the principal, never from the request                                                                                                         | 2026-09-06 |
| A future date cannot fabricate a streak or a score | Was G-6: `loggedAt` had no upper bound, and a burst of future-dated logs built a seven-day streak, its bonus and a winning score in seconds. `@NotInFuture` on both log DTOs now refuses it; `BackdatedScoringIT` proves the exploit scores zero and an honest backdated entry still logs | 2026-09-11 |

## Tests

| Test                                                 | Type        | Risk it covers                                                                                                                                                                                                                                                         |
| ---------------------------------------------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `StreakServiceTest` (4 cases)                        | unit        | Creation, consecutive increment, reset on a gap keeping the record, and R-2                                                                                                                                                                                            |
| `BadgeServiceTest` (4 cases)                         | unit        | Award, R-7, R-8, and the catalogue join                                                                                                                                                                                                                                |
| `GamificationEventListenerTest` (12 cases)           | unit        | The whole points economy: ten for a meal and fifteen for an activity on both the scoreboard and the ledger; the second record of a day scoring nothing; the streak bonus every seventh day and not on day six; the overtake notification firing on the transition only |
| `CompetitionServiceTest` (2 cases)                   | unit        | Creating the week's row with a winner, and accumulation flipping the lead                                                                                                                                                                                              |
| `ConcurrentScoringIT` (2 cases)                      | integration | G-1, with a barrier and an assertion that the requests actually overlapped                                                                                                                                                                                             |
| `TenantIsolationIT`                                  | integration | Cross-pair reads                                                                                                                                                                                                                                                       |
| `CompetitionHistoryIT` (3 cases)                     | integration | A closed week mirrored for each partner, the twelve-week limit, and an empty list for a new account                                                                                                                                                                    |
| `reachable.test.ts` (5), `GamificationPage.test.tsx` | component   | The grid hides a weight badge the goal rules out, never one already earned                                                                                                                                                                                             |

```bash
./mvnw test -Dtest='StreakServiceTest,BadgeServiceTest,CompetitionServiceTest'
./mvnw verify -Dit.test=ConcurrentScoringIT
```

| `LevelTest` (24 cases) | unit | R-16: the curve threshold by threshold, matching the one that was in the browser; how much is left; the bar measuring the current level and not the whole journey; zero, negative and the ceiling |
| `LevelIT` (4 cases) | integration | R-14 and R-15 against a real database: a new account at level 1, the number following what the ledger holds, the bar moving as somebody logs, and the level surviving a season rolling over |

### What is not covered

Two entries were removed here on 2026-10-13: they said `GamificationEventListener`
had no unit test and that the milestone bonus was untested, while the table above
had listed `GamificationEventListenerTest` and its twelve cases since 2026-09-11.
The section had not been updated with the test that closed it.

- **The tie case**, R-10, has no test.
- **`CompetitionService.currentScoreOf` and `partnerOf`** have no tests.
- **`getCurrentCompetition`** is untested; its user lookup is mocked and never stubbed.
- **The badge catalogue endpoint** escapes the tenant isolation sweep, which matches on the
  controller's base path rather than per route. Benign here, since the catalogue is global
  and holds no user data.

## How to verify in production

```sql
-- read only: the invariant R-11 promises, per tenant and week
SELECT c.tenant_id, c.week_start, c.user1_score + c.user2_score AS scoreboard,
       (SELECT coalesce(sum(p.points), 0) FROM point_events p
        WHERE p.tenant_id = c.tenant_id
          AND p.occurred_at >= c.week_start
          AND p.occurred_at < c.week_start + 7) AS ledger
FROM competition_scores c
ORDER BY c.week_start DESC LIMIT 20;

-- read only: a streak longer than its record would break R-5
SELECT count(*) FROM user_streaks WHERE current_count > longest_count;

-- read only: negative points would be G-2 becoming real
SELECT count(*) FROM point_events WHERE points < 0;
```

## Closed on 2026-10-14

**The Weight badge family was empty for everybody.** The `WEIGHT` category existed in the
enum and in V6's CHECK since the beginning and no badge used it, so the screen showed a
family with nothing in it. V34 adds four, and `WeightMilestone` decides them **in the
direction of each person's own goal**, not in kilos lost: this product is built for a pair
with opposite goals, so a badge for losing weight would punish half its users every time
they succeeded. Whoever chose to maintain is rewarded for the opposite, for not having
moved; whoever has not said what they want earns nothing, because picking a side would be
deciding somebody's body for them.

Two things the implementation had to get right, both found by going to the code rather than
assuming:

- Saving the profile already records a weighing, so the start weight has to be read
  **before** the upsert. Otherwise the very first weighing measures against the number just
  typed: a change of zero, forever. Pinned by `ProgressServiceTest`, which verifies the
  order with `InOrder`.
- `findRecentByUser` was capped at 26 points, so somebody weighing weekly for two years has
  their first record outside the window, and that record is exactly what the badge measures
  against. `findStartWeight` reads the oldest row directly.

**Only the top step was awarded**, which left a hole in the collection of anybody who moved
in jumps. The API accepts one weighing a day: somebody who goes two weeks without weighing
and comes back seven kilos along got the seven-kilo badge and never the one for the first
kilo, which they also earned. Every step reached is awarded now; `awardByCode` was already
idempotent.

**A badge never said when it was earned.** `earned_at` has been in the table since V6 and
travels through `EarnedBadge` and `EarnedBadgeResponse` to the API; the screen reduced the
response to a set of codes and threw the date away. The tile shows it, and the flag for
"unlocked" is gone as duplicate information: having the date **is** having the badge.

**"Your streak breaks today" was never shown.** `lastActivityDate` was in the response and
nothing rendered it. The warning is **not** computed in the browser: the rule that continues
a streak lives in `StreakService` (`last.equals(date.minusDays(1))`) and "today" depends on
the user's stored time zone, which the device can contradict. A phone left in another zone
would warn on the wrong day, and an urgent warning on the wrong day is worse than none.
`StreakState` decides it on the server and `/gamification/streaks` carries `recordedToday`
and `breaksToday`.

**Every closed week of the scoreboard was written and then ignored.** `competition_scores`
accumulated a row per week and only the current one was ever read. Measured on the local
database before the change: 30 rows across 5 distinct weeks, none of it visible. The history
comes back from the caller's own side (`yours`, `theirs`, `WON`/`LOST`/`TIED`) rather than as
the stored `user1Score`/`user2Score`, which are positions in the pair and not people: the
dashboard used to work out which side was its own by comparing its user id with the first
entry of the member list, and every screen reading the scoreboard carried a copy of that
reasoning.

**The grid promised weight badges the person could never earn.** The ladder rewards moving
towards the goal and `WEIGHT_STEADY` rewards not moving, so they exclude each other.
`isReachable` mirrors which family `WeightMilestone` grants for each goal and hides the
rest, from the grid and from the total. A badge already earned always stays, whatever the
goal is now, and everything shows while the goal is unknown.

## Known debt

| Item                                       | Impact                                           | When it is meant to be addressed            |
| ------------------------------------------ | ------------------------------------------------ | ------------------------------------------- |
| G-1, scoring is not lock-protected         | Not observed in practice, real in the code shape | With G-3, as one change to the scoring core |
| G-3, no idempotency key on the ledger      | A duplicate would be permanent and undetectable  | Same change                                 |
| G-2, points can be negative                | Latent                                           | With the above                              |
| G-5, the scoreboard response is slot-based | The client has to correlate                      | Align with `SeasonResponse`                 |

## History

| Date       | Change                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | Pull request               |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| 2026-10-13 | The level moved from the browser to the server. It was summed from what the season endpoint returned, so it depended on the API continuing to return the whole history; now it is summed from the ledger, which keeps everything since the first log and survives a season closing or a change of partner. The curve is the same one, threshold for threshold, so nobody changed level in the move. `AwardPointsUseCase` also appeared, because the mission reward is now a second place that grants points | pending                    |
| 2026-09-11 | Future-dated logs refused (`@NotInFuture`), closing the streak/score exploit; `BackdatedScoringIT` added                                                                                                                                                                                                                                                                                                                                                                                                    | `fix/security-findings-v2` |
| 2026-09-11 | The event listener got the test this document called the highest-value one left to write: twelve cases over the whole points economy, including the overtake transition                                                                                                                                                                                                                                                                                                                                     | `fix/audit-loose-ends`     |
| 2026-09-06 | `ConcurrentScoringIT` added, document created                                                                                                                                                                                                                                                                                                                                                                                                                                                               | #32                        |
