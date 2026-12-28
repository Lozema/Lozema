# Database of the task management

Begun by `examples/Lozema.Admin/Migrations/M202612241000_Tasks.cs`. Every main table has `CompanyId`. Later parts add tables of their own.

| Table | Holds | Worth knowing |
| --- | --- | --- |
| `Teams`, `TeamMembers` | Groups of people, for the whole application | A team is switched off, never removed. `IsLead` marks a lead |
| `TaskWorkflows` | Ways of working | One is the default of the company. `OnlyListed` allows only the steps that are written down |
| `TaskStatuses` | Statuses of a workflow in two languages | `Category` is one of eight meanings, which reports count. `Tone` is a tone of the badge |
| `TaskTransitions` | Allowed steps | `Needs` names the fields that must be filled in first |
| `ProjectFolders`, `Projects` | Projects | `Code` such as MKT is unique in the company |
| `ProjectMembers`, `ProjectTeams` | Who works on it, as manager, member or viewer | |
| `ProjectSections`, `ProjectMilestones` | Parts of a project | |
| `TaskCategories`, `TaskTags` with links | Order across projects | Two tags that differ only in Arabic spelling are one |
| `Tasks` | Tasks and subtasks | The key is the number that people read: `T-1042`, beginning at 1001 |
| `TaskPeople` | Further people it is assigned to, reviewers, followers | |
| `TaskRecords` | Links to records of other modules | Kind and key as text; the kinds are known to the code |
| `TimeEntries` | Hours of a person on a day, `M202612241110_TaskTime.cs` | Stay when the task is removed. The state is open, submitted, approved or returned |
| `TaskTimers` | The timer of a person | The key is the person, so there cannot be two |
| `TaskEvents` | What happened | Keys, never names. Removed with the task; the audit log stays |
| `ProjectRecords` | Links of a project to records of other modules | `M202612241400` |
| `TaskWorkflowRules` | Who opens finished tasks again: `anyone`, `managers`, `nobody` | `M202612241410`. No row means `anyone` |
| `TaskTemplates` | Templates of tasks and projects | `M202612241420`. `Content` is a plan in JSON and names no task and no project |
| `TaskFields`, `TaskFieldChoices` | Own fields of the company, or of one project | `M202612241430`. The kind of a field never changes |
| `TaskFieldValues` | One value for a task and a field | A column for each kind |
| `TaskColumnLimits` | The most cards of a status in a project | `M202612241200`. No row means no limit |

## Indexes for many tasks

`M202612241200` adds `IX_Tasks_State` to `Tasks`, and `M202612241210` four more. `IX_Tasks_Seen` holds everything that says who sees a task and in which group it stands, so a count over all tasks reads it and not the table, which is ten times as large. `IX_Tasks_State` finds the first cards of a column, `IX_Tasks_Finished` leaves out what ended long ago, `IX_Tasks_Archived` is for the archive, `IX_Tasks_LastChanged` for the order by the last change. The migration builds them while nobody can write into the table; with 1,000,000 tasks this takes some seconds. The table `TaskLayouts` of the first one is not used any more: layouts are kept with the saved views. It stays until the owner agrees that it is deleted.

`AdminHost` switches the compiler of PostgreSQL off for its connections (`jit=off`): it took longer than it saved.

Structure and time line, `M202612241600` to `M202612241640`:

| Table | Holds | Worth knowing |
| --- | --- | --- |
| `WorkWeeks`, `Holidays` | Work days of a company | Without a row: Sunday to Thursday, 8 hours, the week begins on Sunday |
| `SubtaskRules` | What happens when a task with open subtasks is completed | For the company or one project. Without a row: a warning |
| `TaskChecklists`, `TaskCheckItems` | Checklists | |
| `ChecklistTemplates`, `ChecklistTemplateItems` | Lists that are used again | A copy is made, so a later change of the template reaches no task |
| `TaskDependencies` | `TaskId` waits for `BeforeId` | Circles are checked by `DependencyDesk` under a lock |
| `TaskSeries`, `TaskOccurrences` | Tasks that come again | The key of an occurrence is the series and the day of the rule. It is written before its task, in the same transaction, so no day is made twice |
| `ProjectBaselines`, `BaselineTasks` | Dates as they were | Holds hidden tasks as well; every reader gets only their own |
The index `IX_TaskEvents_State` (`M202612241440`) finds when tasks had a certain meaning, for the reports about blocked time and cycle time.

## What the database refuses by itself

- A private task with a team or assigned to somebody else.
- A task for a team without a team, or for a project without a project; a section or milestone of another project.
- A state that is not the category of the status. When the category of a status changes, `State` of its tasks follows.
- A completed task without a time of completion, and the other way round.
- An end before the beginning, a time without its day, a time without a zone.
- A second default workflow in a company, and a second default status in a workflow.
- A personal project with another manager than its owner.
- A second timer for one person, hours under a minute or over a day, and hours reviewed by the person who worked them.
- A value that is not of the kind of its field, or a choice of another field.
- A shared template that was taken from tasks which its maker may not show to others.

Circles and the depth of subtasks are checked by `TaskDesk` under a lock.

## Days and moments

`DueDate` alone is a day, the same for every reader. With `DueTime` and `TimeZone` it is a moment, and the database works out `DueAt`. A list asks "today" with the zone of the reader, so a day never moves and a moment is never on the wrong day.

## Order of the cards

`Position` is a number with any number of digits. A card between two others gets exactly the middle. When the numbers become long, about a hundred neighbours are spread again. A new order changes neither `UpdateDate` nor `Version`, so dragging a card never makes the open form of somebody else invalid.

## Version

`Version` grows with every change of a task, a project or a team. A change that names an old one is refused.

## Going back

`Down` removes the tables with their content. It is meant for an installation that has not used them. On a server with real tasks the way back is the backup that the update makes: [staging.md](../development/staging.md).
