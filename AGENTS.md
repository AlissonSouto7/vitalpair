# AGENTS.md

Rules for AI agents working in this repository, and a short orientation for the people who
review their work. Claude Code reads this file through `CLAUDE.md`; other tools read it
directly. [frontend/AGENTS.md](frontend/AGENTS.md) and [deploy/AGENTS.md](deploy/AGENTS.md)
add the rules for those folders.

## Read before changing anything

- [docs/ENGINEERING.md](docs/ENGINEERING.md): the non-negotiables, the architecture rules,
  the security checklist and the definition of done. Binding on every change.
- [CONTRIBUTING.md](CONTRIBUTING.md): branches, commits, pull requests, migrations, i18n.
- `docs/features/<name>.md` for the feature being changed, and the ADRs it links.

## Only on the owner's explicit instruction, given for that action

Commit, push, open or merge a pull request, tag, trigger a deploy or a workflow, close or
comment on issues and pull requests, change repository settings. An instruction covers what it
names, for as long as it says: one push, or local commits for the whole session. No commit,
pull request or comment credits an AI.

## Commands that count

| Before claiming               | Run                                                                                                 |
| ----------------------------- | --------------------------------------------------------------------------------------------------- |
| The backend is green          | `./mvnw verify`; `test` skips every integration test. The image smoke test is in the `verify` skill |
| The frontend is green         | `npm run typecheck && npm run lint && npm run deadcode && npm run build`, then `npm run test` alone |
| The browser suite passes      | The steps in [.claude/skills/e2e-like-ci](.claude/skills/e2e-like-ci/SKILL.md)                      |
| A count written in a document | `scripts/count-code.sh`                                                                             |

The skills in `.claude/skills/` (`verify`, `e2e-like-ci`, `session-start`, `handoff`) are
written as checklists, so a tool that cannot run them as skills can still follow them.

## Traps that have already cost time

- **ArchUnit's frozen cycles** fail on a changed constructor signature even with no new
  cycle. Regenerate the store with the whole unit suite, never with `-Dtest=` (see the
  `verify` skill).
- **The frontend suite under load** produces timeouts and late timers that are not defects.
  Reproduce a failure with the suite running alone before calling it a bug.
- **GitHub API lists are paged.** Pass `per_page=100` before counting alerts, runs or pull
  requests: the default page once turned 45 open alerts into 23.
- **CI red on `main` right after a merge** has been Maven Central answering 429 while
  Dependabot rebased its pull requests. Read the failing step before suspecting the code.
- **npm 10 and 11 crash** with `Cannot read properties of null (reading 'edgesOut')` while
  resolving Vitest's optional peers. `npx npm@latest install` resolves the tree, and
  `npm ci` on npm 10, which CI uses, installs from the resulting lockfile.
- **Bundle size** is the gzip of every script `dist/index.html` loads, not the entry chunk:
  Vite has merged and split chunks between minor versions.
- **On Windows**, `./mvnw package` cannot replace the jar while the backend runs from it.

## Where knowledge lives

| Kind                                                                      | Place                                               |
| ------------------------------------------------------------------------- | --------------------------------------------------- |
| Rules, commands and traps anyone needs                                    | This file, the folder `AGENTS.md` files, `docs/`    |
| Why something is the way it is                                            | `docs/adr/`                                         |
| What is in flight                                                         | Open pull requests and their branches               |
| Open security findings, pricing, strategy, the session log, handoff notes | `.claude/notes/`, untracked, on the owner's machine |
| One agent's private memory                                                | That tool's own store                               |

A fact learned in a session that would save the next session time goes into the first row's
place, in the change that taught it. Private memory holds only what is private. Scratch
files and plans go in `.claude/notes/` or a temporary folder, never in the tree.

## Sessions

Start with the `session-start` skill; pause or finish with the `handoff` skill. One goal per
session, with its expected size said at the start, and at most two branches open at a time,
counting those waiting for the owner.
