# Known limits

State of 2026-12-24.

- The own order in "My tasks" is changed by the menu or with Alt and the arrow keys, not by dragging.
- Workload: everybody has the work time of the company; there are no part-time hours or personal leave yet. Work is spread evenly up to the due day, and work without a due day stands beside the table. Private tasks are left out, so the sum can be too low.
- A timer that runs over midnight counts for the day on which it began. The person can correct it by hand.
- The week begins on the day that the language of the reader begins it, not yet on that of the company.
- Handing in hours tells the reviewer nothing by notice or email; their page shows what waits.
- Hours are no payroll and no invoice. "Billable" is only a mark that the report adds up.
- Rules act up to a minute after the change that starts them.
- The page of a project looks up orders and products to connect. Records of other modules can be connected by the service only.
- A template holds no checklists yet.
- The rule about open subtasks can be chosen for the company in the settings; for one project only the service can change it.
- One report and one part of the dashboard wait for the recorded hours, see [metrics.md](metrics.md).
- The styles of the dashboard were 33 KB compressed before the tasks, above the budget of 30 KB in [performance.md](performance.md). Those of the tasks add 2 KB, and only for somebody who has such a part.
- A copy takes no files, no comments and no hours, and moves days by one distance without asking which are working days. It takes up to 500 tasks; 500 took about 6 seconds in a cloud container.
- The activity of a project shows what is in the audit log, without what has moved to the archive.
- When a status or a workflow is replaced, no notice goes out and no rule runs for the moved tasks. Each has a line in its history.
- Own fields cannot be typed into the search as `name:value`, and boards and lists are not grouped by them.
- A project can be put away, not removed.
- The list counts to 10,000 and then says "more than 10,000". Groups and the board count everything.
- A board shows at most 40 columns, 50 lanes and 1,200 cards at once, and says how many columns and lanes are left out. Each column loads its next cards.
- Cards are drawn by the browser only when they come into sight. There is no virtual list on the board; the 1,200 are its limit.
- Two people who move cards at the same time lose nothing, but the board of the other one shows it only after their next step or after loading. Nothing is sent to open pages by itself.
- The search looks for words in the title and for the number. The description, comments and files are not searched.
- With 500,000 tasks and more some requests are slower than their budget, and a change of 200 tasks at once takes 2.1 to 2.9 seconds at every size. See [performance.md](performance.md).
- The speed of the timeline, the dashboard and the reports is not measured yet.
- Real phones, Safari, and screen readers were not tried. See [accessibility.md](accessibility.md#only-people-can-check).
- Never tried on staging, nor with a copy of real data.
- An installation with several companies has never been run. The border between companies is tested with a second company in the database of the tests.
- When a module does not answer, a task shows its other records and does not say that some are missing.
- On a touch screen a bar of the timeline is not dragged, because a finger scrolls. Its menu opens the dates as fields.
- Loading more than 500 tasks of the timeline happens in parts while somebody scrolls, so the end of a long project is not there at once.
- A new task of a series copies people, tags and checklists, and neither subtasks nor links to records.
- Planned days of a series after completion are not on the calendar, because nobody knows them.
- Moving a task with subtasks on the timeline does not move the subtasks.
- The timeline shows one project of up to 10,000 tasks. Dependencies on other projects count in the preview and are not drawn.
- What comments and files leave out: [comments-files.md](comments-files.md).
- What notices and reminders leave out: [notices.md](notices.md).
