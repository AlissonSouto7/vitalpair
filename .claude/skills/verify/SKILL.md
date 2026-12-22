---
name: verify
description: Prove a change is green the way CI will judge it, backend and frontend. Use before saying a change passes, before asking to commit, and when asked to verify or check the build.
---

# Verify

Every result reported comes from a command run in this session, with its exit code and the
counts it printed. Anything not run is named as not run.

## 1. Backend, when anything outside `frontend/` and `docs/` changed

Docker must be running: the integration tests start Postgres, Redis and Mailpit in
Testcontainers (`docker info` answers in a second when it is up).

```bash
./mvnw -B -ntp verify
```

Read the totals from the surefire (unit) and failsafe (`*IT`) summaries. `./mvnw test` is not
a substitute: it skips every integration test.

If `Dockerfile`, `application.yaml` or anything read at startup changed, also run the steps
of "The backend image starts and answers its readiness probe" in `.github/workflows/ci.yml`.
No Maven command covers them.

## 2. Frontend, when `frontend/` changed

From `frontend/`. These four can run in parallel:

```bash
npm run typecheck
npm run lint
npm run deadcode
npm run build
```

Then the unit and component suite, with nothing else running:

```bash
npm run test
```

A timeout or a timer firing after teardown under load is not a defect until it reproduces
with the suite alone.

## 3. When a frozen ArchUnit rule fails

`HexagonalArchitectureTest` freezes the package cycles that already exist in
`src/test/resources/archunit_store/`. Changing the signature of a class that sits on one of
those cycles fails the test with no new cycle, because the store holds the old signature.

1. Confirm no real cycle was added: read the violation, not only its count.
2. `rm -f src/test/resources/archunit_store/*`
3. `./mvnw test`, the whole unit suite. With `-Dtest=` the store is rebuilt from that run's
   classes only, which hides debt instead of recording it.
4. Compare the new store with `git diff --stat`: a store that shrank by far more than the
   change explains is partial. Start again.
5. Prove the rule still bites: add a class that creates a real cycle (an `application`
   class of one feature importing another feature's `infrastructure`), run the test, see it
   fail, delete the class, and restore the store from git if that run rewrote it.

## 4. Report

One line per command: what ran, exit code, counts. Then what was not run and why.
