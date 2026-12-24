# Known limits

State of 2026-12-24.

- The overview, "My tasks", one task and adding a task are the only pages so far. Lists, board, projects, calendar and the others are being built.
- The own order in "My tasks" is changed by the menu or with Alt and the arrow keys, not by dragging. Nothing can be snoozed before TM-10.
- Comments, files, time, reminders, approvals, rules, templates and own fields are planned and do not exist, neither as a table nor as a service.
- A status can say that it needs an approval. Nothing asks for it before TM-14.
- Workflows can be read and not yet changed; only the standard workflow exists.
- A project can be put away, not removed.
- Speed is not measured beyond the tests. See [performance.md](performance.md).
- Never tried on staging, nor with a copy of real data.
- An installation with several companies has never been run. The border between companies is tested with a second company in the database of the tests.
- Modules in packages cannot name records yet, see [integration.md](integration.md).
- Subtasks, checklists, dependencies, work days, recurrence, calendar, timeline and baselines have services and tests, and no page yet.
- A new task of a series copies people, tags and checklists, and neither subtasks nor links to records.
- Planned days of a series after completion are not on the calendar, because nobody knows them.
- Moving a task with subtasks on the timeline does not move the subtasks.
- The timeline shows one project of up to 10,000 tasks. Dependencies on other projects count in the preview and are not drawn.
