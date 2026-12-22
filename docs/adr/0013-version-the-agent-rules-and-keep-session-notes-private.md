# ADR 0013: Version the agent rules and skills; keep session notes private

- **Status**: Proposed
- **Date**: 2026-12-22
- **Deciders**: Alisson Souto
- **Supersedes**: nothing
- **Superseded by**: nothing

## Context

Most changes in this repository are written with an AI agent. Until now everything the agents
knew about the project lived outside it: `CLAUDE.md` and `.claude/` were ignored by git, and
the traps that had cost time (the ArchUnit store, the browser suite's environment, `verify`
against `test`) existed only in one tool's private memory on one machine. Another machine,
another tool, or a person reviewing the work could not see them.

It cost time in measurable ways. In December 2026 the open Dependabot alerts were reported as
23 when there were 45, because the API's first page was counted; a handoff note was written by
hand; a memory describing the CI browser job had drifted from the workflow (it said e-mail was
enabled, the job disables it).

The ignored folder also held things that must not be versioned: open security findings,
pricing, the session log, and a settings file whose permissions had accumulated one-off
commands, one of them carrying a personal e-mail address.

## Decision

- `AGENTS.md` at the root, and in `frontend/` and `deploy/`, holds the rules for agents: what
  needs the owner's instruction, the commands that count, the known traps, and where each
  kind of knowledge lives. It points to `docs/ENGINEERING.md` and `CONTRIBUTING.md` instead of
  restating them. Each folder's `CLAUDE.md` contains only `@AGENTS.md`, so every tool reads the
  same file.
- `.claude/skills/` holds the procedures that repeat: `verify`, `e2e-like-ci`,
  `session-start`, `handoff`. They are written as checklists, so a tool without skills can
  follow them. A skill that depends on configuration (the browser job's environment) points
  to the file that holds it instead of copying it.
- `.claude/settings.json` is versioned with generic permissions only: read and test commands
  are allowed, push, merge, tags, workflow runs and write calls to the GitHub API ask first,
  and reading the environment files is denied. One machine's permissions live in the
  untracked `.claude/settings.local.json`.
- `.claude/notes/` stays untracked: open findings, pricing, strategy, the session log and
  handoff notes.

## Alternatives considered

- **Path-scoped rule files in `.claude/rules/`.** Claude Code would load them by file
  pattern, but they would be a second copy of what the folder `AGENTS.md` files say, readable
  by one tool only.
- **Keep everything private.** Cheapest today, and the reason the same traps were rediscovered.
- **Version the session notes too.** The notes hold open vulnerabilities and pricing; the
  repository is public.

## Consequences

- A fact learned in a session is promoted into `AGENTS.md` or the docs in the change that
  taught it; this is a review item like any other.
- The rules can go stale like any document. A trap that no longer applies is removed, and a
  skill that names a command is updated when the command changes.
- A clone of the repository is enough for an agent to work by the same rules; the session
  notes remain on the owner's machine.

## Verification

- `git check-ignore` on a fresh worktree: `.claude/notes/*` and `.claude/settings.local.json`
  are ignored; `AGENTS.md`, `CLAUDE.md`, `.claude/settings.json` and `.claude/skills/*` are
  not.
- `.claude/settings.json` validated against the SchemaStore schema for Claude Code settings,
  with a malformed rule as the negative control.
- A secret scan over the files added here finds nothing.
