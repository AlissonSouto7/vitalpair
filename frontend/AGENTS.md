# frontend/AGENTS.md

Rules for agents working in `frontend/`, on top of the [root AGENTS.md](../AGENTS.md). What
the folder is and how to run it is in [README.md](README.md); the visual rules are in
[docs/design/README.md](../docs/design/README.md).

## Screens

- **A screen is redesigned only after the owner chooses.** Show four proposals that differ in
  structure, not only in colour, as working pages at 390 px and 1440 px in both themes, with
  real data and the screen's states (loading, empty, error, free and paid, alone and paired).
  The choice and its reason go in the pull request that builds it.
- **A screen that moves is built from `src/components/fridge/` only.** A missing piece is
  added there, with its test and a place in `/design/pieces`, never inside the screen. Do not
  mix the fridge pieces with `components/ui` on one screen.
- **Look at the result as a person would** before calling it done: 390 px and 1440 px, light
  and dark, no sideways scroll, every state reached. An automated browser defaults to
  English; pin the product language with `localStorage['vitalpair-lang'] = 'pt'`.

## Code

- Interface text exists only in `src/locales`, in all four languages at once.
- `npm run typecheck`, not a bare `tsc`, which reads a stale build cache.
- A test that reads a file from disk starts with `/// <reference types="node" />`. Never add
  `node` to `tsconfig.app.json`: that lets browser code use `process` and `fs`.
- `npm run test` runs alone. Next to `./mvnw verify` or a build it fails on time, not on
  behaviour.
- A file stays under 325 lines (ESLint enforces it); split by responsibility, not by cutting
  the file in half.
