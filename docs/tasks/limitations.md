# Known limits

State of 2026-12-24.

- The overview, "My tasks", one task and adding a task are the only pages so far. Lists, board, projects, calendar and the others are being built.
- The own order in "My tasks" is changed by the menu or with Alt and the arrow keys, not by dragging. Nothing can be snoozed before TM-10.
- Checklists, dependencies, comments, files, time, recurrence, reminders, approvals, rules, templates and own fields are planned and do not exist, neither as a table nor as a service.
- A status can say that it needs an approval. Nothing asks for it before TM-14.
- Workflows can be read and not yet changed; only the standard workflow exists.
- A project can be put away, not removed.
- Speed is not measured beyond the tests. See [performance.md](performance.md).
- Never tried on staging, nor with a copy of real data.
- An installation with several companies has never been run. The border between companies is tested with a second company in the database of the tests.
- Modules in packages cannot name records yet, see [integration.md](integration.md).
