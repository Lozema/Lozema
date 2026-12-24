# Known limits

State of 2026-12-24.

- The overview, "My tasks", one task and adding a task were the first pages. Calendar and timeline came next. Lists, board, projects and the others are being built.
- The own order in "My tasks" is changed by the menu or with Alt and the arrow keys, not by dragging.
- A timer that runs over midnight counts for the day on which it began. The person can correct it by hand.
- The week begins on the day that the language of the reader begins it, not yet on that of the company.
- Handing in hours tells the reviewer nothing by notice or email; their page shows what waits.
- Hours are no payroll and no invoice. "Billable" is only a mark that the report adds up.
- Comments, files, notices, reminders, approvals and rules exist as tables and services, and no page shows them yet. No page turns "needs an approval" on for a status.
- Rules act up to a minute after the change that starts them.
- No page turns "needs an approval" on for a status yet.
- The file limits, the time zone, the late notice of a company and "nobody approves their own work" have their fields in `Notices/CompanySettings.tsx`. They show when the page for the settings of the tasks is joined.
- Workflows, templates, own fields, categories and folders have services and no page yet.
- A copy takes no files, no comments and no hours, and moves days by one distance without asking which are working days. It takes up to 500 tasks; 500 took about 6 seconds in a cloud container.
- The activity of a project shows what is in the audit log, without what has moved to the archive.
- When a status or a workflow is replaced, no notice goes out and no rule runs for the moved tasks. Each has a line in its history.
- Own fields cannot be typed into the search as `name:value`, and boards and lists are not grouped by them.
- A project can be put away, not removed.
- Speed is not measured beyond the tests. See [performance.md](performance.md).
- Never tried on staging, nor with a copy of real data.
- An installation with several companies has never been run. The border between companies is tested with a second company in the database of the tests.
- When a module does not answer, a task shows its other records and does not say that some are missing.
- Work days, holidays and the rule about open subtasks have a finished form that no page shows yet.
- On a touch screen a bar of the timeline is not dragged, because a finger scrolls. Its menu opens the dates as fields.
- Loading more than 500 tasks of the timeline happens in parts while somebody scrolls, so the end of a long project is not there at once.
- A new task of a series copies people, tags and checklists, and neither subtasks nor links to records.
- Planned days of a series after completion are not on the calendar, because nobody knows them.
- Moving a task with subtasks on the timeline does not move the subtasks.
- The timeline shows one project of up to 10,000 tasks. Dependencies on other projects count in the preview and are not drawn.
- Comments and files have services and no page. What they leave out: [comments-files.md](comments-files.md).
- Notices and reminders work without a page of their own for the choices. What they leave out: [notices.md](notices.md).
- What comments and files leave out: [comments-files.md](comments-files.md).
- What notices and reminders leave out: [notices.md](notices.md).
