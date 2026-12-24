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

## Groups and layouts of the list: `View/…`

| Service | Asks for | Answers |
| --- | --- | --- |
| `Groups` | The list request, and `By`: `status`, `assignee`, `project`, `priority`, `due`, `team`, `milestone`, `tag`; `Folded` with the keys of folded groups | `Groups`, all with `Key`, `Name` and `Count`; `Places` and `Entities` for the rows of this page; `TotalCount` of rows and `Tasks`, each counted once. With tags a task can stand in two groups |
| `SaveLayout` | `View` (`list` or `board`), `Content` | Keeps columns, widths and choices for the signed-in person |

Saved views use the service of the application for every list. A view keeps the address, never rows, so a shared one shows each reader their own tasks.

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
| `Project/Retrieve` | `ProjectId` | `Entity`, `MayManage`, `MayAddTasks` |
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
| `ColumnFull`, `ColumnBusy` | The column holds as many cards as its limit allows, or too many people move cards into it at this moment |
| `NoSuchRecord` | Unknown kind, missing record, or no right to it |

The others name a wrong field: `TitleNeeded`, `NameNeeded`, `NameTaken`, `CodeTaken`, `WrongCode`, `WrongDates`, `WrongTime`, `WrongValue`, `NotInProject`, `NoSuchProject`, `NoSuchTeam`, `NoSuchMember`, `TooMany`, `TooManyTags`, `TooManyRecords`, `TooManyTasks`, `TooManyFields`, `WrongStatuses`, `WrongReplacement`, `WrongOrder`, `WrongContent`, `EmptyTemplate`, `ChoicesNeeded`, `InvalidFilter`.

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
