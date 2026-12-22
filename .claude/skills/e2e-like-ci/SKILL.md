---
name: e2e-like-ci
description: Run the Playwright browser suite locally under the same conditions as the CI "Browser tests" job. Use before claiming the browser tests pass, and before diagnosing any browser test failure.
---

# Browser tests, the way CI runs them

The source of truth is the `e2e` job in `.github/workflows/ci.yml`. Read it each time: its
environment differs from the local defaults on purpose, and copying it here would let the
two drift apart.

1. **Services.** `docker compose up -d` at the repository root starts Postgres, Redis and
   Mailpit with the same database name, user and password the job uses.
2. **Package the backend** with the exact command of the job's "Package the backend" step.
   On Windows, stop any backend already running from the jar first.
3. **Start the backend** with every variable of the job's "Start the backend" step, then wait
   for `curl -sf http://localhost:9090/actuator/health`. The raised rate limits matter: with
   the defaults the suite exhausts them and fails with "Muitas tentativas", which looks like
   a defect and is not.
4. **Build and run** from `frontend/`: `npm run build`, then `npm run e2e`.
5. **Stop the backend** afterwards.

## When a test fails

- First confirm the backend runs with the job's environment. Most local-only failures were a
  mismatch there.
- To see what the page actually did, write a temporary spec that listens to
  `page.on('request' | 'response' | 'console' | 'pageerror')` and run it with `--no-deps`, so
  the setup project does not stop it. Delete it afterwards: the suite collects it and it
  enters the count.
- The HTML report in `frontend/playwright-report/` has a trace and a video of the failing
  step.
