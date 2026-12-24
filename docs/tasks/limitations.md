# Known limits

State of 2026-12-24.

- The overview, "My tasks", tasks, projects, teams, templates, reports and settings have pages. Lists, board, calendar and the others are being built.
- The own order in "My tasks" is changed by the menu or with Alt and the arrow keys, not by dragging.
- Comments, files, notices and reminders exist as tables and services, and no page shows them yet.
- Checklists, dependencies, time, recurrence, approvals and rules are planned and do not exist, neither as a table nor as a service.
- A status can say that it needs an approval. Nothing asks for it before TM-14.
- The page of a project looks up orders and products to connect. Records of other modules can be connected by the service only.
- A template holds no checklists before TM-08.3.
- Two reports and two parts of the dashboard wait for time and approvals, see [metrics.md](metrics.md).
- The styles of the dashboard were 33 KB compressed before the tasks, above the budget of 30 KB in [performance.md](performance.md). Those of the tasks add 2 KB, and only for somebody who has such a part.
- A copy takes no files, no comments and no hours, and moves days by one distance without asking which are working days. It takes up to 500 tasks; 500 took about 6 seconds in a cloud container.
- The activity of a project shows what is in the audit log, without what has moved to the archive.
- When a status or a workflow is replaced, no notice goes out and no rule runs for the moved tasks. Each has a line in its history.
- Own fields cannot be typed into the search as `name:value`, and boards and lists are not grouped by them.
- A project can be put away, not removed.
- Speed is not measured beyond the tests. See [performance.md](performance.md).
- Never tried on staging, nor with a copy of real data.
- An installation with several companies has never been run. The border between companies is tested with a second company in the database of the tests.
- Modules in packages cannot name records yet, see [integration.md](integration.md).
- Comments and files have services and no page. What they leave out: [comments-files.md](comments-files.md).
- Notices and reminders work without a page of their own for the choices. What they leave out: [notices.md](notices.md).
