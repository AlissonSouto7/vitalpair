---
name: handoff
description: Pause or close a work session so the next one starts where this one stopped. Use when the owner asks to stop, pause or continue later, and at the end of every block of work.
---

# Handoff

Never commit as part of a handoff; committing needs its own instruction.

1. **State.** Branch, uncommitted files (`git status --short`), what was verified (command,
   result) and what was not.
2. **Handoff note.** Write or replace `.claude/notes/<topic>/HANDOFF.md`: where it stopped,
   the traps found, the next steps as commands, and anything waiting on someone. Copy into the
   same folder any intermediate file the next session needs: the session's temporary folder
   can be cleared overnight.
3. **Session log.** Add an entry at the top of `.claude/notes/session-log.md`: goal, planned
   and actual size, what was delivered complete and tested, rework and its cause, what was
   deferred and why.
4. **Promote what was learned.** A trap or a command the next person needs goes into the
   relevant `AGENTS.md` or doc in the current branch, or is named as a follow-up. A memory
   or note found to be wrong is corrected wherever it was written, with the reason.
5. **Tell the owner** in a few lines what is done, what is pending, and where the note is.
