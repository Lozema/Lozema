# Known limits

State of 2026-12-24.

- **There is no page yet.** Services, tables and rights exist; the pages follow from TM-04 on.
- Checklists, dependencies, time, recurrence, templates and own fields are planned and do not exist, neither as a table nor as a service.
- Approvals have services and no page. No page turns "needs an approval" on for a status yet.
- Rules have services and no page. They act up to a minute after the change that starts them.
- Workflows can be read and not yet changed; only the standard workflow exists.
- A project can be put away, not removed.
- Speed is not measured beyond the tests. See [performance.md](performance.md).
- Never tried on staging, nor with a copy of real data.
- An installation with several companies has never been run. The border between companies is tested with a second company in the database of the tests.
- Modules in packages cannot name records yet, see [integration.md](integration.md).
- Comments and files have services and no page. What they leave out: [comments-files.md](comments-files.md).
- Notices and reminders work without a page of their own for the choices. What they leave out: [notices.md](notices.md).
