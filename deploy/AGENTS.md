# deploy/AGENTS.md

Rules for agents working in `deploy/`, on top of the [root AGENTS.md](../AGENTS.md). How the
servers are laid out and operated is in [README.md](README.md) and
[docs/runbooks/](../docs/runbooks/).

- **Nothing reaches a server from an agent.** Staging deploys itself when a pull request is
  merged into `main`; production waits for the owner's approval in the pipeline
  ([ADR 0011](../docs/adr/0011-deploy-from-the-pipeline-with-production-behind-an-approval.md)).
  Do not run `deploy.sh`, `rollback.sh` or `restore.sh` against a server, and do not trigger
  the CD workflow.
- **Production is read through the owner.** When a question needs production, hand the owner
  a read-only command with the output to expect and what each possible result means, then
  wait for theirs. A local or staging measurement is not a statement about production.
- **Secrets stay where they are.** `deploy/env/*.env` exists only on the servers. Never print
  one, copy it into a file, a log, a pull request or a chat, or add a real value to an
  `.example` file.
- **Rehearse before proposing.** A change to a compose file, the edge configuration or a
  script runs first on a developer machine, as described in "Rehearsing on a developer
  machine" in the README, and the pull request says what was rehearsed.
