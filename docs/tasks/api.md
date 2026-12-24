# Services of the task management

All are `POST` with JSON under `/Services/Tasks/`, need a session, the key against forged requests, and `Tasks:View`. They are the services of the pages, not a public interface for programs outside. The shapes are the classes in `Modules/Tasks/**/…Endpoint.cs`.

An answer without an error has the fields below. A refusal has `Error.Code`, `Error.Message` in the language of the person, and `Error.Arguments` with the name of the field when there is one.

## Tasks: `Task/…`

| Service | Asks for | Answers |
| --- | --- | --- |
| `List` | The usual list request (`Take`, `Skip`, `Sort`, `ContainsText`, `EqualityFilter`, `Criteria`, `TimeZone`) and `Filter` | `Entities`, `TotalCount`, `People` with the name of each number in the lists. At most 1,000 rows |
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
| `Export` | The list request | An Excel file. Needs `Tasks:Export` |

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

## Projects, teams, workflows

| Service | Asks for | Answers |
| --- | --- | --- |
| `Project/List` | List request, `Archived` | Projects that the person sees, with tasks and completed tasks as far as they see those |
| `Project/Retrieve` | `ProjectId` | `Entity`, `MayManage`, `MayAddTasks` |
| `Project/Create`, `Project/Update` | As for tasks | `ProjectId` |
| `Project/Archive`, `Project/Restore` | `ProjectId` | `ProjectId` |
| `Team/List`, `Team/Retrieve` | | Teams |
| `Team/Save` | `TeamId` for a change, `Version`, `Entity`. Needs `Tasks:Teams` | `Entity` |
| `Workflow/List` | | Workflows with statuses and steps |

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
| `WorkflowInUse` | The project has tasks, so its workflow stays |
| `NotAMember`, `NotInTeam` | The person sees the project or team and does not belong to it |
| `PrivateStays`, `PersonalStays`, `SharedTasks` | It has to be shared, or made private, first |
| `PersonCannotOpen`, `NoSuchPerson` | The person cannot get a task |
| `BoardChanged` | The neighbour card is gone. Load the column again |
| `SubtasksOpen`, `ChecklistOpen`, `TaskIsDone` | A completed task has no open subtasks where the project says so, and no open required item |
| `ProgressIsCounted` | It follows from the subtasks |
| `Circle`, `OwnTree`, `AlreadyThere` | A dependency that cannot be |
| `NoSeries`, `DueNeeded`, `WrongRule`, `NotPlanned`, `DatesByRule`, `NoCancelled` | A series |
| `NoSuchRecord` | Unknown kind, missing record, or no right to it |

The others name a wrong field: `TitleNeeded`, `NameNeeded`, `NameTaken`, `CodeTaken`, `WrongCode`, `WrongDates`, `WrongTime`, `WrongValue`, `NotInProject`, `NoSuchProject`, `NoSuchTeam`, `NoSuchMember`, `TooMany`, `TooManyTags`, `TooManyRecords`, `InvalidFilter`.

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
