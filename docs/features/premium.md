# Feature: premium (the paid plan)

- **Status**: shipped; nobody can buy it yet
- **Owner**: @AlissonSouto7
- **Last updated**: 2026-12-23

## What it is and where it lives

The AI features (the weekly meal plan, the daily workout, the meal photo) belong
to a paid plan. Nobody has paid yet, and there is no way to pay: the plan is a
column that billing will write one day, and two test accounts hold it for life.
Until then, every account is FREE and the AI features are visible but closed, with
a notice saying they are part of the paid plan.

|                   |                                                                                                            |
| ----------------- | ---------------------------------------------------------------------------------------------------------- |
| Frontend route    | none of its own; the notice renders inside `/meal-plan`, `/workout-plan` and the photo tab of `/nutrition` |
| Who can access it | any signed-in user reads their own entitlement                                                             |
| Backend package   | `com.aps.vitalpair.entitlement`, with the plan itself on `user`                                            |
| Feature flag      | none; `users.plan` is the switch                                                                           |

## Architecture

| Layer         | Files                                                                                                                                                                    |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Route         | `entitlement/infrastructure/web/EntitlementController.java`                                                                                                              |
| Use case port | `entitlement/domain/port/in/AiEntitlementUseCase.java`                                                                                                                   |
| Service       | `entitlement/application/service/AiEntitlementService.java`, with a `Clock` (`config/ClockConfig.java`, new)                                                             |
| Exception     | `entitlement/domain/exception/AiAccessRequiredException.java` → 402 in `EntitlementExceptionHandler`                                                                     |
| Allowance     | `AiAllowanceUseCase` → `AiAllowanceService`; counter `AiUsageRepositoryPort` → `infrastructure/persistence/AiUsageJdbcAdapter`; limits in `config/AiAllowanceProperties` |
| Allowance end | `AiAllowanceUsedException` → 429 with `Retry-After` in `EntitlementExceptionHandler`                                                                                     |
| Data          | `user/domain/model/Plan.java`; `User.plan`, `User.planExpiresAt`, `User.hasPremium(Instant)`; `UserJpaEntity` columns `plan`, `plan_expires_at`                          |
| Guarded       | `ai/application/service/MealPlanService` (`generate`, `swap`), `WorkoutPlanService.generate`, `mealvision/application/service/MealVisionService.analyze`                 |
| Frontend      | `src/api/entitlement.ts`, `src/features/premium/{queries.ts,PremiumCallout.tsx}`, `src/locales/premium.ts`; read by the three AI screens                                 |

The feature is its own package because the answer depends on `user` (the plan)
and `pair` (the partner), and `ai` and `mealvision` must not reach into either.
It imports the two features' published output ports and exposes one input port;
nothing imports it back, so no cycle joins the six the ArchUnit rule freezes.

### Endpoints

| Method | Path                      | Action                              | Who can call it |
| ------ | ------------------------- | ----------------------------------- | --------------- |
| GET    | `/api/v1/entitlements/me` | `{ plan, aiAccess }` for the caller | signed-in user  |
| PUT    | `/api/v1/admin/plans`     | Grant or remove a plan by e-mail    | ADMIN only      |

And the four that now answer **402** without a plan: `POST /api/v1/meal-plan/generate`,
`POST /api/v1/meal-plan/swap`, `POST /api/v1/workout-plan/generate`,
`POST /api/v1/nutrition/photo`. Reading an existing plan, ticking exercises and
finishing a workout stay open: they cost nothing and belong to the person.

The same four answer **429** with `Retry-After` (seconds to the next month) when the
person has the plan and has used the month's allowance of that feature. The message
says the limit and the day it comes back.

### Data

| Table      | Created in | Notes                                                                                                                                             |
| ---------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `users`    | V28        | `plan VARCHAR(20) NOT NULL DEFAULT 'FREE'`, `plan_expires_at TIMESTAMPTZ NULL`; additive, expand/contract                                         |
| `ai_usage` | V35        | `(user_id, period, kind) → used`; one row per person, month (first day, person's zone) and feature. No `tenant_id`: the allowance is the person's |

## Business rules

| #    | Rule                                                                                                                             | Why                                                                                                                                                                                                                                                                                                                                                  |
| ---- | -------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P-1  | The plan belongs to the person who pays, and follows them out of a pair                                                          | Decided 2026-09-11 ("option A"): someone who paid and ends a pair keeps what they bought                                                                                                                                                                                                                                                             |
| P-2  | While the pair is active, the partner has the same access                                                                        | A pair is the product's unit; one plan covers both people for as long as they are a pair                                                                                                                                                                                                                                                             |
| P-3  | A pair that is PENDING or ENDED lends nothing                                                                                    | Pending has no partner; ended is over. The borrowed access disappears the moment the pair does                                                                                                                                                                                                                                                       |
| P-4  | PREMIUM with no expiry is a lifetime plan; an expiry exactly now counts as expired                                               | The two test accounts are lifetime; a subscription will write an expiry. `hasPremium` compares against the injected clock                                                                                                                                                                                                                            |
| P-5  | The check runs before validation and before any paid call                                                                        | A person without the plan hears about the plan, not about a missing calorie target, and the model is never called on their behalf                                                                                                                                                                                                                    |
| P-6  | The refusal is 402, with the reason in the message                                                                               | 403 reads as "forbidden" and 503 as "try later"; neither is true. The message is in Portuguese, like every other user-facing backend message                                                                                                                                                                                                         |
| P-7  | The interface decides from the entitlement, not from a refused request                                                           | The screens read `/entitlements/me` and show the notice; a free account never sees a button that would only answer 402. Unknown (loading, error) is treated as open, and the server then decides                                                                                                                                                     |
| P-10 | Each person has a monthly allowance per feature: 5 meal plans, 5 workouts, 30 meal swaps, 60 photos (`vitalpair.ai.allowance.*`) | One price covers the pair. Without a ceiling, one account could spend about R$ 106 a day within the hourly rate limits. With these limits, a pair using everything costs about R$ 14,30 a month in AI (Sonnet 5 at US$ 2/10 per million tokens, R$ 5,85 per dollar with IOF, token counts measured 2026-09-15), under the R$ 19,90 recommended price |
| P-11 | The month is the person's calendar month, in their own zone                                                                      | The allowance comes back at midnight on the 1st where they live, not at 21:00 the day before (UTC)                                                                                                                                                                                                                                                   |
| P-12 | A use is reserved before the model call and given back when the call fails                                                       | The reservation is one conditional upsert committed on its own (`REQUIRES_NEW`), so two requests at once cannot both take the last use; a failed call gave the person nothing                                                                                                                                                                        |
| P-13 | Access is checked first, then validation, then the allowance                                                                     | A free account hears about the plan; a refused request (no profile, no plan for the week) costs no use                                                                                                                                                                                                                                               |
| P-14 | Joining or leaving a pair neither resets nor moves the allowance                                                                 | It is keyed by `user_id` alone, so the tenant migration does not touch it                                                                                                                                                                                                                                                                            |
| P-8  | Ending or forming a pair invalidates the cached entitlement                                                                      | `PairPage` invalidates the `['entitlement']` query when the pair changes, because that is exactly when the borrowed access appears or disappears                                                                                                                                                                                                     |

## Security findings

### Verified and fine

| Check                                        | How it was verified                                                                                                                      | Date       |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| The plan cannot be set through the API       | `plan` and `plan_expires_at` are on no request record; `UpdateProfileRequest` is unchanged. Only SQL on the machine writes them today    | 2026-09-11 |
| The entitlement read is scoped to the caller | `entitlementOf(principal.userId())`; `TenantIsolationIT` lists `/api/v1/entitlements/me` among the reads that never leak the other pair  | 2026-09-11 |
| The partner lookup cannot be steered         | The pair is found by the caller's own `tenantId`, never by an id from the request                                                        | 2026-09-11 |
| No paid call happens for a free account      | `AiGateIT` gets 402 from all four endpoints with WireMock recording nothing; `MealVisionService` checks before the image is even decoded | 2026-09-11 |
| Rate limits still apply in front of the gate | The limiter is a servlet filter; `RateLimitIT` runs with premium accounts and still sees 429 at the cap                                  | 2026-09-11 |

### Open

| ID  | Severity | File                                      | What happens                                                                                                                                                                                                                                                                                                                                              | Measured impact                                                            | Why it is still open                                                                                                                                                                                                                                              |
| --- | -------- | ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P-9 | Info     | `AdminPlanController`, `GrantPlanService` | **Closed on 27/09/2026.** Granting a plan was a SQL statement typed on the machine: it needed SSH, left no trace of who granted it, and had to be repeated per account. The reasoning for leaving it open ("an admin endpoint before billing would have no product behind it") stopped holding once two people needed the paid mode on a phone to test it | Two accounts, by hand, and no way to answer "why is this account premium?" | `PUT /api/v1/admin/plans`, behind `hasRole('ADMIN')`, logging the grant with the request id. Verified on a running server: a normal account asking for premium for itself gets 403 and nothing reaches the use case; removing the role guard makes that test fail |

## Tests

| Test                                                        | Type        | Risk it covers                                                                                                                                                                                                                                                                                                                                                        |
| ----------------------------------------------------------- | ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AiEntitlementServiceTest` (11)                             | unit        | Every branch of P-1 to P-4 with a fixed clock: free alone, premium, expired, expiring now, partner active, partner ended, partner pending, partner expired, and `require` both ways                                                                                                                                                                                   |
| `AiGateIT` (5)                                              | integration | A new account is FREE with no access; all four endpoints answer 402 with the reason; a premium account gets past the door; a partner borrows and loses it when the pair ends while the payer keeps it; anonymous is 401                                                                                                                                               |
| `AiAllowanceServiceTest` (5)                                | unit        | The month in São Paulo at 23:30 on 31 December (UTC already in January); each feature against its own limit; the refusal message and reset instant; refund on failure, to the month reserved                                                                                                                                                                          |
| `AiAllowanceIT` (8)                                         | integration | Used allowance → 429 with `Retry-After` and nothing sent to Anthropic; the last use served and counted; features counted apart; a 529 from Anthropic gives the use back; a refused request costs nothing; a second request fired inside the first cannot take the last use; eight threads released at once for the last use let exactly one through; pairing keeps it |
| `AiAllowancePropertiesTest` (2)                             | unit        | A limit of 0 stops the application from starting (the reservation's first insert writes 1 without consulting the limit)                                                                                                                                                                                                                                               |
| `TenantIsolationIT`                                         | integration | `/api/v1/entitlements/me` never shows the other pair                                                                                                                                                                                                                                                                                                                  |
| `MealPlanPage.test.tsx` (2), `WorkoutPlanPage.test.tsx` (2) | component   | The notice instead of the generate button for a free account; the button and no notice with access                                                                                                                                                                                                                                                                    |
| `NutritionPage.test.tsx` (+2)                               | component   | The photo tab shows the notice instead of the camera, and the camera with access                                                                                                                                                                                                                                                                                      |

```bash
./mvnw test -Dtest=AiEntitlementServiceTest
./mvnw verify -Dit.test=AiGateIT
./mvnw test -Dtest=AiAllowanceServiceTest
./mvnw verify -Dit.test=AiAllowanceIT
npm --prefix frontend test -- premium mealplan workoutplan nutrition
```

Every integration test that reaches an AI feature now calls `grantPremium(session)`
from `AbstractIntegrationTest`, which writes the column directly: there is no
endpoint for it on purpose.

### What is not covered

- **A plan that expires while the person is on the screen.** The entitlement is
  cached for five minutes; the server still refuses, and the screen shows the
  refusal's message.
- **A partner's plan expiring**, as opposed to the pair ending: covered in the unit
  test, not through HTTP.
- **The notice's copy in three languages** is checked for parity, not for meaning.
- **The 429 message is Portuguese only**, like every backend message; a person using
  English, Spanish or French reads it in Portuguese.
- **The screens do not show how much is left.** `/entitlements/me` does not report the
  counter yet; the person learns the limit when they reach it.

## How to verify in production

```sql
-- read only: who has a plan, and until when
SELECT email, plan, plan_expires_at FROM users WHERE plan <> 'FREE' AND deleted_at IS NULL;

-- read only: refusals in the last day, from the access log of the edge (402 on the AI routes)
-- docker logs vitalpair-edge-nginx-1 2>&1 | grep -E '"POST /api/v1/(meal-plan|workout-plan|nutrition/photo)' | grep ' 402 '

-- read only: this month's use per feature, and who is at the limit
SELECT kind, count(*) AS people, sum(used) AS calls, max(used) AS top
FROM ai_usage WHERE period = date_trunc('month', now() AT TIME ZONE 'America/Sao_Paulo')::date
GROUP BY kind ORDER BY kind;
```

Granting a lifetime plan, until billing exists (on the machine, as the operator):

```sql
UPDATE users SET plan = 'PREMIUM', plan_expires_at = NULL WHERE email = 'someone@example.com';
```

## Known debt

| Item                                      | Impact                                                                                                                                                   | When it is meant to be addressed |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| No way to buy the plan                    | The notice says "not on sale yet", and it is not                                                                                                         | Billing, after the launch        |
| The model's token usage is not stored     | The allowance counts calls, not tokens; real cost per call is still the September measurement                                                            | One Anthropic gateway (M4)       |
| The rate limiter opens when Redis is down | No longer an unbounded cost: the monthly allowance lives in Postgres and still applies                                                                   | Stays this way unless measured   |
| The first ADMIN is still a SQL update     | `role` is granted by a database statement and never through the API, on purpose: an endpoint that hands out ADMIN is an endpoint that can hand out ADMIN | Stays this way                   |

## History

| Date       | Change                                                                                                                                                                                                                                                                                                                                                                                                 | Pull request           |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------- |
| 2026-09-27 | `PUT /api/v1/admin/plans` closes P-9: granting the paid plan was a SQL statement that needed SSH and left no trace. Two people needed the paid mode on their phones to test it, and doing that by hand per account, per environment, was the wrong shape. The first ADMIN is still granted by a database update, deliberately: an endpoint that hands out ADMIN is an endpoint that can hand out ADMIN | `fix/premium-admin`    |
| 2026-09-11 | Created: the plan on the user (V28), the entitlement feature, the four endpoints behind 402, the notice in the three screens, and the rule that the plan follows the payer and is shared while the pair lasts                                                                                                                                                                                          | #95                    |
| 2026-09-11 | Live on staging: V28 applied, the two test accounts granted a lifetime plan, the Anthropic key put on the server. Proved from outside: a free account gets 402 on all three AI endpoints, a premium account generated a real workout in 15s, and the notice renders on the three screens for the free account only                                                                                     | `docs/deploy-findings` |
