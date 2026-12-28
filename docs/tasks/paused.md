# What is open

The owner paused new functions of the task management on 2026-12-24 at 12:45 UTC, until the component library was complete, and let them go on on 2026-12-28 at 09:39 UTC. This page says where each phase stands and what comes next. The states of every single task are in [matrix.md](matrix.md), the limits in [limitations.md](limitations.md).

On `develop` and on staging, but never looked at there: TM-00, TM-01, TM-02, TM-04, TM-05, and the server side of TM-03, TM-09, TM-10, TM-14, TM-15 and TM-18. The other built parts come with pull request 188, which joins 184, 189 and 191.

| Phase | Built | Missing | Next step |
| --- | --- | --- | --- |
| TM-03 Projects and teams | List, project page, copy, archive, teams | On the project page: files, recorded hours, records of modules | Hours through `TimeReads.OfProjects`, then files with the parts of `Files/` |
| TM-06 Lists and views | List, groups, views, search, archive, export | Nothing of the order | Look at it on staging |
| TM-07 Board | Board on the Kanban of the library, with limits, lanes and quick card | Never tried with a finger on a real device | Look at it on staging |
| TM-08 Subtasks and dependencies | All four parts; the rule about open subtasks for the company | The rule on the page of a project | Load `SubtaskRule` with the key of the project |
| TM-09 Comments and files | Comments, mentions, files, read marks | Files other than pictures need ClamAV on the server, never tried with the real program | Try it on staging |
| TM-10 Notices and reminders | Notices, reminders, choices of a person and of the company | Email never tried with a real mail server; no notice when a status or workflow is replaced | Try it on staging |
| TM-11 Calendar and recurrence | Work days, calendar, recurring tasks | Nothing of the order | Look at it on staging |
| TM-12 Timeline | Timeline, preview of new dates, critical path, baseline | Nothing of the order | Look at it on staging |
| TM-13 Time and workload | Timer, time sheets, approval, report. The workload page is built and tested and not in any pull request | Joining the workload | Take `after-188.bundle` from the folder `task-management` of the project files |
| TM-14 Approvals | Approvals, stand-ins, report, part of the dashboard | Nothing of the order | Look at it on staging |
| TM-15 Automation | Engine and pages | No rule runs when a status or workflow is replaced | Look at it on staging |
| TM-16 Business records | Tasks on the pages of orders, products and refunds; records of modules | Nothing of the order | Look at it on staging |
| TM-17 Dashboard and reports | 15 of 16 reports, 12 of 13 parts | Report and part of estimated against recorded time | A `TaskReport` that reads `TimeReads`, without ranking anybody, then the part `tasksTime` |
| TM-18 Templates and settings | Workflows, categories, own fields, templates, settings | Checklists in templates, own fields in the typed search and as groups | Checklists in templates |
| TM-19 Speed and accessibility | Each page is checked for accessibility by its own test | Everything else of the phase | Invented data in four sizes |
| TM-20 Together | Guides for people and administrators, in the same bundle as the workload | The 25 scenarios, the demonstration project, staging, the final package | `tests/app/tasks-story.test.ts` |
