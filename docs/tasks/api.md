# Services of the task management

All are `POST` with JSON under `/Services/Tasks/`, need a session, the key against forged requests, and `Tasks:View`. They are the services of the pages, not a public interface for programs outside. The shapes are the classes in `Modules/Tasks/**/…Endpoint.cs`.

An answer without an error has the fields below. A refusal has `Error.Code`, `Error.Message` in the language of the person, and `Error.Arguments` with the name of the field when there is one.

## Tasks: `Task/…`

| Service | Asks for | Answers |
| --- | --- | --- |
| `List` | The usual list request (`Take`, `Skip`, `Sort`, `ContainsText`, `EqualityFilter`, `Criteria`, `TimeZone`) and `Filter` | `Entities`, `TotalCount`, `HasMore`, `People` with the name of each number in the lists, `OwnValues`. At most 1,000 rows. It counts to 10,000; behind that `HasMore` is true |
| `Retrieve` | `TaskId` | `Entity`, `Rights`, `People`, `Records` that the person may see |
| `Create` | `RequestId`, `Entity`, `Records` | `TaskId`. The same `RequestId` again gives the same task |
| `Update` | `TaskId`, `Version`, `Entity` with only the changed fields | `TaskId` |
| `UpdateMany` | `TaskIds`, `Entity` | `Failed` |
| `Move` | `Move`: `TaskId`, `StatusId` with `Version`, `AfterId` or `BeforeId` | `TaskId` |
| `Archive`, `Restore`, `Delete` | `TaskIds` | `Failed` |
| `Follow` | `TaskId`, `Follow` | |
| `History` | `TaskId`, `Before` | 50 `Events`, the newest first, and `People` |
| `Count` | `TimeZone` | The numbers beside the views of "My tasks" |
| `Link`, `Unlink` | `TaskId`, `RecordType`, `RecordId` | |
| `People` | | Everybody a task can be given to |
| `Export` | The list request, `ExportColumns`, `ExportNames`, `Format` | An Excel or CSV file. Needs `Tasks:Export` |
| `ExportColumns` | The list request. With a project its own fields come too | The columns a file can have. Needs `Tasks:Export` |

`Filter`:

| Field | Values |
| --- | --- |
| `Scope` | `assigned`, `created`, `delegated`, `watching`, `reviewing`, `teams`, seen from the signed-in person |
| `Due` | `overdue`, `today`, `tomorrow`, `week`, `upcoming`, `none`, in the zone of the reader. `week` is today and the six days after it |
| `Open` | True for what is to do, false for completed and cancelled |
| `Archived` | Without it the archive is left out, true shows only the archive |
| `TopOnly` | Without subtasks |
| `PersonId`, `Tags`, `RecordType` with `RecordId` | |

Only named fields of `Entity` are written, so a field that is sent as `null` is emptied and a field that is missing stays. `AssigneeIds`, `ReviewerIds`, `FollowerIds` and `Tags` replace the whole list. Fields that follow from others are refused.

A change of several tasks takes up to 200. Each stands for itself: `Failed` has `TaskId`, `ErrorCode`, `Message`, and `Title` only when the person sees the task.

## Groups of the list: `View/…`

| Service | Asks for | Answers |
| --- | --- | --- |
| `Groups` | The list request, and `By`: `status`, `assignee`, `project`, `priority`, `due`, `team`, `milestone`, `tag`; `Folded` with the keys of folded groups | `Groups`, all with `Key`, `Name` and `Count`; `Places` and `Entities` for the rows of this page; `TotalCount` of rows and `Tasks`, each counted once. With tags a task can stand in two groups |

Saved views, and how a person arranged the list and the board, use the services of the application for every list: `Settings/SavedView/…` with the lists `tasks`, `archive` and `board`. A view keeps the address, never rows, so a shared one shows each reader their own tasks.

## Board: `Board/…`

| Service | Asks for | Answers |
| --- | --- | --- |
| `Read` | The list request, `ProjectId`, `Columns` (`status`, `assignee`), `Lanes` (`assignee`, `priority`, `project`), `Cards` for each cell, `FinishedDays` | `Columns` with their totals and limits, `Lanes`, `Cells` with the count of all and the first `TaskIds`, `Entities`, `Facts`, `MayLimit`. At most 40 columns, 50 lanes and 1,200 cards; `LeftOut` counts columns and lanes without room |
| `More` | The same, `Column`, `Lane`, `AfterId` | The next cards behind that one |
| `SetLimit` | `ProjectId`, `StatusId`, `Most`, `Refuses` | Managers of the project. `Most` null takes the limit away. A full column answers `ColumnFull` on every way into it, or only warns. Private tasks are neither counted nor refused |

Cards are moved with `Task/Move`. Without a project a column holds all statuses with the same meaning.

## Search

`ContainsText` of `Task/List`, `View/Groups` and the board understands words, a number such as `1042` or `T-1042`, and expressions, all of which must hold. A comma gives several values, of which one is enough: `priority:high,urgent`. A name with spaces stands in quotes: `project:"New website"`.

| Expression | In Arabic | Values |
| --- | --- | --- |
| `status:` | `الحالة:` | `open`, `closed`, a meaning such as `active`, or the name of a status |
| `priority:` | `الأولوية:` | `urgent`, `high`, `normal`, `low`, `none` |
| `assignee:`, `owner:`, `created:` | `المسؤول:`, `المالك:`, `المنشئ:` | `me`, a name; `assignee:none` |
| `due:` | `الاستحقاق:` | `today`, `tomorrow`, `week`, `overdue`, `upcoming`, `none`, a day |
| `project:`, `team:`, `milestone:`, `tag:` | `المشروع:`, `الفريق:`, `المرحلة:`, `الوسم:` | A name or code, `none` |
| `type:` | `النوع:` | `task`, `request`, `issue`, `meeting`, `milestone` |
| `blocked:` | `عالقة:` | `true`, `false` |
| `has:` | `لها:` | `subtasks`, and what other parts register, see [integration.md](integration.md) |

An unknown expression or value is refused and named. A hidden project gives the same answer as one that does not exist.

## Projects, teams, workflows

| Service | Asks for | Answers |
| --- | --- | --- |
| `Project/List` | List request, `Archived` | Projects that the person sees, with tasks and completed tasks as far as they see those |
| `Project/Retrieve` | `ProjectId` | `Entity`, `MayManage`, `MayAddTasks`, `Records`, and `RecordedMinutes` of everybody on the tasks that the person sees |
| `File/OfProject` | `ProjectId` | The newest 200 `Files` of its tasks and their comments that the person sees, with `TaskId` and `TaskTitle` |
| `Project/Create`, `Project/Update` | As for tasks | `ProjectId` |
| `Project/Archive`, `Project/Restore` | `ProjectId` | `ProjectId` |
| `Project/Copy` | `RequestId`, `ProjectId`, `Entity` with `Code`, `Name` and what is different, `WithTasks`, `WithPeople` | `ProjectId`, `PeopleLeftOut` |
| `Project/SetWorkflow` | `ProjectId`, `Version`, `WorkflowId`, `Replace` with the new status for each old one | `ProjectId` |
| `Project/Link`, `Project/Unlink` | `ProjectId`, `RecordType`, `RecordId` | |
| `Project/Changes` | `ProjectId`, `Before`. Members only | 50 `Changes` of the project itself, from the audit log |
| `Project/TaskEvents` | `ProjectId`, `Before` | 50 `Events` of the tasks that the reader sees, with `People` |
| `ProjectFolder/List`, `Save`, `Delete`, `Sort` | `FolderId`, `Name`, or `FolderIds` in their new order. Changes need `Tasks:Projects` | All `Folders` |
| `Team/List`, `Team/Retrieve` | | Teams |
| `Team/Save` | `TeamId` for a change, `Version`, `Entity`. Needs `Tasks:Teams` | `Entity` |
| `Team/Work` | `TeamId`, `TimeZone` | Open and overdue tasks of each member, in the order of their names, as far as the reader sees them |
| `Workflow/List` | | Workflows with statuses, steps and `Reopen` |
| `Workflow/Save` | `WorkflowId` for a change, `Version`, `Entity`, `Replace`. Needs `Tasks:Settings` | All `Workflows`, `SavedId` |
| `Workflow/Delete`, `Workflow/MakeDefault` | `WorkflowId`, `Replace` | All `Workflows` |
| `Category/List`, `Save`, `Delete` | `CategoryId`, names, `ReplaceId` for the tasks of a deleted one | All `Categories` |

`Project/List` also takes `Filter` with `Mine`, `TeamId` and `Tags`, and counts overdue tasks when the request has a `TimeZone`.

`Workflow/Save` takes the whole workflow. Each status has a `Key`, a word of the page, by which `Steps` (`From`, `To`, `Needs`) and `Replace` name it, because a new status has no number yet. A status that is missing is taken away. If it has tasks, `Replace` says for its number the `Key` of the status that takes them.

`Sections` and `Milestones` of a project replace the whole list. One with an `Id` keeps its tasks; one that is missing is removed and its tasks stay in the project.

## Subtasks, checklists, dependencies

Adding, moving, promoting and ordering subtasks are `Task/Create`, `Task/Update` with `ParentId`, and `Task/Move`.

| Service | Asks for | Answers |
| --- | --- | --- |
| `Subtask/Tree` | `TaskId` | `Tasks` in the order of reading with `ParentId` and `Level`, at most 2,000, and `IsCut`. What is under a hidden task stands under the nearest one that is seen |
| `Subtask/BeforeDone` | `TaskIds` | Those with something open: `OpenSubtasks`, `OpenRequiredItems`, `WhenOpen`. For `warn` the page asks the person before it completes the task |
| `Subtask/Rule`, `Subtask/SaveRule` | `ProjectId`, or none for the company; `WhenOpen` is `allow`, `warn`, `refuse`, or `null` to follow the company | `WhenOpen`, `Own`, `MayChange` |
| `Checklist/Of` | `TaskId` | `Checklists` with `Items`, `MayEdit` |
| `Checklist/Add`, `Rename`, `Remove` | `TaskId` with `RequestId`, or `ChecklistId` with `Version` | `Id` |
| `Checklist/AddItem`, `ChangeItem`, `RemoveItem`, `MoveItem` | `Item` holds the whole item: `Title`, `IsRequired`, `AssigneeId`, `DueDate`. A move names `ChecklistId` and `AfterId` | `Id` |
| `Checklist/Tick` | `ItemId`, `IsDone`. Also for the person to whom the item is assigned | |
| `Checklist/Templates`, `SaveTemplate`, `RemoveTemplate`, `UseTemplate` | `TemplateId`, `Entity`, `TaskId` | Own and shared lists |
| `Dependency/Of` | `TaskId` | `Before` and `After`. A hidden task in `Before` has `IsHidden` and no number; one in `After` is left out |
| `Dependency/Add`, `Change`, `Remove` | `TaskId`, `BeforeId`, `Kind` (`fs`, `ss`, `ff`, `sf`), `LagDays` in work days, −365 to 365 | `Id` |

## Work days, calendar, recurrence, timeline

A day is `2026-12-22` and never passes through a time zone. An hour is `2026-12-22T10:30` by the clocks of the `TimeZone` in the request.

| Service | Asks for | Answers |
| --- | --- | --- |
| `WorkDays/Retrieve`, `WorkDays/Save` | The whole settings with `Version`. Saving needs `Tasks:Settings` | `WorkDays` and `FirstDay` (0 is Sunday), `DayMinutes`, `Holidays` |
| `Calendar/Read` | `From`, `To` (100 days at most), `TimeZone`, `Filter`, `ProjectId`, `TeamId` | At most 1,000 `Items` with `Start` and `End`, `IsCut`, `Today`, `DaysOff`. An item with `Planned` is a day of a series that has no task yet |
| `Calendar/Move` | `TaskId`, `Version`, `Start`, `End` | `TaskId` |
| `Recurrence/Of` | `TaskId` | Rule, state, `Problem`, the last 20 and the next 10 |
| `Recurrence/Preview` | `Rule` with `From` | `Next` |
| `Recurrence/Save`, `Remove`, `Pause` | `Rule`, `TimeZone`, `DaysAhead` (0 to 60), `Version` of the series; `Pause` | |
| `Recurrence/Change` | `Scope` (`one`, `following`, `all`), `Entity`, `Version` of the task | |
| `Recurrence/Skip`, `MakeEarly` | `Day` of a planned one. `Skip` without a day cancels the task itself | `TaskId` |
| `Timeline/Read` | `ProjectId`, `TimeZone`, `Skip`, `Take` (500 at most), `OnlyOpen`, `BaselineId` | `Tasks`, `TotalCount`, `Links`, `Sections`, `Milestones`, `First`, `Last`, `DaysOff` |
| `Timeline/Preview` | `Moves` with `TaskId`, `StartDate`, `DueDate` | `Changes`: the wished ones and what follows, with `Stays` and `IsTooEarly`; `Hidden` is a number. Writes nothing |
| `Timeline/Apply` | `Moves` with `Version`, 200 at most | All of them or none |
| `Timeline/Critical` | `ProjectId` | `SlackDays` of each open task with a date; `IsPartial` when the project has tasks that the reader does not see |
| `Timeline/Baselines`, `SaveBaseline`, `RemoveBaseline` | `ProjectId`, `Name`, `BaselineId`. Writing needs a manager of the project | |

## Templates: `Template/…`

| Service | Asks for | Answers |
| --- | --- | --- |
| `List` | | `Templates`: own ones and shared ones. `MayShare` |
| `Retrieve` | `TemplateId` | `Entity`, `Content`, `People` |
| `Create`, `Update` | `RequestId` for a new one, `TemplateId` and `Version` for a change, `Entity`: `Kind`, `Name`, `Note`, `IsShared`, `Content` | `TemplateId` |
| `Take` | `RequestId`, `TaskId` or `ProjectId`, `Name`, `IsShared`, `WithTasks`, `WithPeople` | `TemplateId`, `TasksLeftOut` |
| `Use` | `RequestId`, `TemplateId`, `StartDate`, and `Task` or `Project` with what the person chose. A template of a project needs `Project` with `Code` and `Name` | `Kind`, `Id`, `PeopleLeftOut` |
| `Delete` | `TemplateId` | |

`Content` holds `Tasks` (the first is the task, the others are under it) or `Project`. The shapes are in `Templates/TaskPlan.cs`. Days are distances from `StartDate`; without a `StartDate` the new tasks have none.

## Own fields: `Field/…`

| Service | Asks for | Answers |
| --- | --- | --- |
| `List` | `WithInactive` | `Fields` of the company and of the projects that the reader sees, with `Choices` |
| `Save`, `Delete`, `Sort` | `FieldId`, `Version`, `Entity`, or `ProjectId` and `FieldIds` | All `Fields`, `SavedId` |
| `OfTask` | `TaskId` | The `Fields` that this task has, `Values`, `People` |
| `SetValues` | `TaskId`, `Version`, `Values` by the number of the field | The same |

A value in JSON is a text, a number, a day as `2027-01-31`, true or false, or the number of a choice or person. `null` empties the field.

Every answer with tasks has `OwnValues`: by the number of the task, then of the field. A list is filtered with `Filter.Fields`, each with `FieldId`, `Operator` and `Value`, and ordered by `Own:12`:

| Kind | Operators |
| --- | --- |
| `text` | `contains`, `is`, `empty`, `filled` |
| `number`, `date` | `is`, `from`, `to`, `empty`, `filled` |
| `choice`, `person`, `yesno` | `is` with one value or a list, `empty`, `filled` |

## Reports: `Report/…`

They need `Tasks:Reports`. The request is that of `Task/List`, with `Filter.Report`: `Key`, `From`, `To`, `By`. All other filters and the search hold as well.

| Service | Asks for | Answers |
| --- | --- | --- |
| `List` | | `Reports` with `Key`, `Name`, `Formula`, `By`, `OverPeriod`, `NeedsProject`. `MayExport` |
| `Read` | `Filter.Report`, `TimeZone` | `Found` with `Columns`, `Rows`, `Total`, `LeftOut` |
| `Export` | The same and `Format`. Needs `Tasks:Export` | The table as a file |
| `Counts` | `By` and the filters of a list. Needs only `Tasks:View` | `Groups` with `Count`, for the dashboard |

The tasks behind a number: `Task/List` with the same request and `Filter.Report.Measure`, the key of the column, and `Row`, the key of the row. The formulas: [metrics.md](metrics.md).

## Codes of refusals

| Code | Means |
| --- | --- |
| `EntityNotFound` | It does not exist, or the person may not see it |
| `AccessDenied` | It is seen and may not be changed, or a right is missing |
| `ConcurrencyConflict` | Somebody changed it since. Read it again and show both values |
| `IsArchived`, `ProjectIsArchived` | It has to be restored first |
| `WrongStatus`, `WrongStep`, `StepNeeds` | The workflow does not allow it. `StepNeeds` names the fields |
| `Circle`, `TooDeep`, `FollowsParent`, `HasSubtasks` | The tree of subtasks |
| `OnlyArchived` | Only an archived task can be removed |
| `WorkflowInUse` | The project has tasks: use `Project/SetWorkflow`. Or a project uses the workflow, so it cannot be deleted |
| `StatusInUse`, `MeaningStays`, `DefaultStays` | The status has tasks and needs another in its place, or keeps its meaning. The default workflow stays until another is the default |
| `FieldInUse`, `ChoiceInUse`, `KindStays` | Values would be lost |
| `NoSuchField`, `WrongKind` | The task does not have the field, or the value is not of its kind |
| `TemplateStaysOwn` | It was taken from tasks that its maker may not show to others |
| `NotAMember`, `NotInTeam` | The person sees the project or team and does not belong to it |
| `PrivateStays`, `PersonalStays`, `SharedTasks` | It has to be shared, or made private, first |
| `PersonCannotOpen`, `NoSuchPerson` | The person cannot get a task |
| `BoardChanged` | The neighbour card is gone. Load the column again |
| `SubtasksOpen`, `ChecklistOpen`, `TaskIsDone` | A completed task has no open subtasks where the project says so, and no open required item |
| `ProgressIsCounted` | It follows from the subtasks |
| `Circle`, `OwnTree`, `AlreadyThere` | A dependency that cannot be |
| `NoSeries`, `DueNeeded`, `WrongRule`, `NotPlanned`, `DatesByRule`, `NoCancelled` | A series |
| `ColumnFull`, `ColumnBusy` | The column holds as many cards as its limit allows, or too many people move cards into it at this moment |
| `NoSuchRecord` | Unknown kind, missing record, or no right to it |

The others name a wrong field: `TitleNeeded`, `NameNeeded`, `NameTaken`, `CodeTaken`, `WrongCode`, `WrongDates`, `WrongTime`, `WrongValue`, `NotInProject`, `NoSuchProject`, `NoSuchTeam`, `NoSuchMember`, `TooMany`, `TooManyTags`, `TooManyRecords`, `TooManyTasks`, `TooManyFields`, `WrongStatuses`, `WrongReplacement`, `WrongOrder`, `WrongContent`, `EmptyTemplate`, `ChoicesNeeded`, `NoSuchReport`, `ProjectNeeded`, `InvalidPeriod`, `InvalidFilter`.

## Hours: `Time/…`

| Service | Asks for | Answers |
| --- | --- | --- |
| `Timer` | | `Timer` of the signed-in person, or nothing. `Seconds` is counted by the server |
| `Start` | `TaskId`, `TimeZone`, `StopOther` | `Timer`. With another timer it refuses (`TimerExists`), unless `StopOther` writes that one down first |
| `Pause`, `Resume` | | `Timer` |
| `Stop` | `Entity`, may be missing | `TimeEntryId`. `Minutes` in it takes the place of what was counted, and is needed after 24 hours (`TimerTooLong`) |
| `Discard` | | Removes the timer without hours |
| `List` | `From`, `To`, `UserId` | `Entries` of the person, or of somebody whose hours the reader reviews |
| `OfTask` | `TaskId` | `Entries` the reader may see one by one, `Minutes` of everybody, `MayRecord`, `Timer` |
| `Create` | `RequestId`, `TimeZone`, `Entity` | `TimeEntryId`. The same `RequestId` again gives the same entry |
| `Update`, `Delete` | `Key` with `TimeEntryId` and `Version`; `Entity` | |
| `HandIn`, `TakeBack` | `From`, `To` | `Count` |
| `People` | `From`, `To` | People whose hours the reader reviews, what waits, and since when. Needs `TaskTime:Review` |
| `Review` | `UserId`, `Keys`, `IsApproved`, `Reason` | All or nothing. A reason is needed to send back. Needs `TaskTime:Review` |
| `Report` | `From`, `To` (at most 366 days), `Scope` (`mine`, `people`, `work`), `By` (`day`, `task`, `project`, `person`) | `Rows` with sums and the estimate |

`Entity` has `TaskId`, `Day`, `Minutes` (1 to 1,440), `Note` and `IsBillable`.

## Planned work: `Workload/…`

Both need `TaskTime:Workload`.

| Service | Request | Answer |
|---|---|---|
| `List` | `TimeZone`, `From` (two years at most from today), `ByDay`, `TeamId` | `Columns` with `First`, `Last`, `Capacity` in minutes: eight weeks, or seven days. `People` by name with `Planned` for each column, `Hidden`, `Undated`, `NoEstimate`. `Teams`, `HasMore` after 300 people |
| `Of` | The same and `UserId` | `Tasks` of that person that the reader may see, with `Planned` in the columns and `Left` |

## Personal marks, `Services/Tasks/Mark/…`

They change no task and no version. A task that the person may not see answers `EntityNotFound`.

| Method | Request | What happens |
| --- | --- | --- |
| `Favorite`, `Mute` | `TaskId`, `On` | Set or taken away for the signed-in person |
| `Seen` | `TaskId` | Remembers the moment, for "last seen" |
| `Arrange` | `TaskIds`, at most 200 | The own order. Tasks that the person may not see are left out |

## What the forms offer

| Method | Request | Answer |
| --- | --- | --- |
| `Services/Tasks/Quick/Form` | nothing | Words, projects and people for the form that opens over every page. Needs the right to create |
| `Services/Tasks/Choices/List` | `ProjectId`, may be missing | Projects in which the person may work, sections and milestones of the project, teams, categories and people. A project that the person may not see gives empty lists |
