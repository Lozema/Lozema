# Known limits

State of 2026-12-24.

- The overview, "My tasks", one task and adding a task are the only pages so far. Lists, board, projects, calendar and the others are being built.
- The own order in "My tasks" is changed by the menu or with Alt and the arrow keys, not by dragging.
- Comments, files, notices and reminders exist as tables and services, and no page shows them yet.
- Checklists, dependencies, recurrence, approvals, rules, templates and own fields are planned and do not exist, neither as a table nor as a service.
- A status can say that it needs an approval. Nothing asks for it before TM-14.
- Workflows can be read and not yet changed; only the standard workflow exists.
- A timer that runs over midnight counts for the day on which it began. The person can correct it by hand.
- The week begins on the day that the language of the reader begins it, not yet on that of the company.
- Handing in hours tells the reviewer nothing by notice or email; their page shows what waits.
- Hours are no payroll and no invoice. "Billable" is only a mark that the report adds up.
- A project can be put away, not removed.
- Speed is not measured beyond the tests. See [performance.md](performance.md).
- Never tried on staging, nor with a copy of real data.
- An installation with several companies has never been run. The border between companies is tested with a second company in the database of the tests.
- When a module does not answer, a task shows its other records and does not say that some are missing.
- Comments and files have services and no page. What they leave out: [comments-files.md](comments-files.md).
- Notices and reminders work without a page of their own for the choices. What they leave out: [notices.md](notices.md).
