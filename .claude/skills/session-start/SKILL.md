---
name: session-start
description: Open a work session on VitalPair by reading the real state of the repository, CI and the last handoff. Use at the start of a session, when resuming after a pause, or when asked where things stand.
---

# Session start

Read the state; report only what needs attention. Nothing found means nothing reported.

1. **Working tree.** `git status -sb`, then `git fetch -q origin` and
   `git rev-list --left-right --count origin/main...HEAD` for how far the branch is behind and
   ahead. List local branches with unmerged commits (`git branch --no-merged origin/main`).
2. **Pull requests.** `gh pr list --state open --json number,title,headRefName,updatedAt` and
   `gh pr checks <n>` for each one that is ours. Dependabot's are counted, not listed.
3. **Main.** `gh run list --branch main --event push --limit 4`: is the latest CI and CD green?
4. **Alerts.** `gh api 'repos/{owner}/{repo}/dependabot/alerts?state=open&per_page=100' --jq length`.
   Always `per_page=100`; the default page undercounts.
5. **Where the last session stopped.** Any `.claude/notes/**/HANDOFF.md`, and the newest
   entry of `.claude/notes/session-log.md`, when present.

Raise, with evidence, any of: a branch unpublished for more than two days or behind `main`;
more than two branches open, counting those waiting for the owner; red CI on `main`; a
handoff step waiting on someone; work finished but not in the customer's hands.

Then agree on one goal for the session and say its expected size.
