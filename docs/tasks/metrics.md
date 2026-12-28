# Reports and their formulas

Every number counts only the tasks that its reader sees, so two people can read different numbers for the same project. Each number leads to its tasks: `Task/List` with the same `Filter.Report` uses the same conditions, so the list is exactly what was counted.

Rules for all of them:

- A day begins where the reader is. A period has both its first and its last day.
- Up to 31 days are shown by day, up to half a year in weeks from the first day, longer periods by month. At most 1,100 days.
- Reports over a period count archived tasks too, because what was done stays done. Reports about the present leave them out. Tasks deleted for good are in none.
- A share or an average of nothing is empty, not 0.
- The meaning of a status counts, not its name, so reports hold across workflows.
- A task counts for its main responsible person only, and for the project and team that it has now.
- Nobody is ranked. Only the workload is divided by person, in the order of the names, and it counts open work.

| Report | Key | Formula |
| --- | --- | --- |
| Task completion rate | `completion` | Tasks added in the period, without cancelled ones. Rate = those completed by now ÷ all of them × 100. |
| Tasks completed on time | `ontime` | Tasks completed in the period. On time: completed on the due day or before it, or before its hour if it has one. Rate = completed on time ÷ completed with a due day × 100. |
| Overdue tasks | `overdue` | Open tasks whose due time has passed by now. Days late = today − due day. |
| Average completion time | `duration` | For tasks completed in the period: from the beginning of the planned start day, or from when the task was added if it has none, until it was completed. Median: half of the tasks needed less time. |
| Cycle time | `cycle` | For tasks completed in the period: from the first time the task was in progress until it was last completed. A task that was never in progress counts neither in the average nor in the median. |
| Lead time | `lead` | For tasks completed in the period: from when the task was added until it was last completed. |
| Time recorded on tasks | `time` | The hours that everybody recorded on the days of the period for tasks that you see, how many of them are billable, and how many are approved. The report does not say whose hours they are. |
| Estimated against recorded time | `estimates` | For tasks completed in the period that have an estimate and recorded hours: the sum of the estimates and of all hours recorded on them. Share = recorded ÷ estimated × 100. More than 100% means that the work took longer than its estimate. The numbers do not measure how well anybody works. |
| Workload distribution | `workload` | Tasks that are open now, by the main person responsible for each, and the sum of their estimated time. In the order of the names. The numbers do not measure how well anybody works. |
| Tasks per project | `projects` | The tasks of each project now, without cancelled and archived ones. |
| Tasks per team | `teams` | The tasks of each team now, without cancelled and archived ones. |
| Blocked time | `blocked` | The hours within the period in which a task had a status that means "blocked", until now if it still has. Average = sum of the hours ÷ number of these tasks. |
| Reopened tasks | `reopened` | Tasks that went from completed or cancelled back to an open status in the period, and how many times that happened. |
| Duration of approvals | `approval` | Requests to approve tasks that were answered in the period, with a yes, a no or a wish for changes: from the request to the last answer. Average = sum of the hours ÷ number of requests. Requests that were taken back do not count. |
| Project progress | `progress` | Share completed = completed tasks ÷ all tasks of the project without cancelled and archived ones × 100. Beside it is what the project manager wrote, if the progress is written by hand. |
| Burndown | `burndown` | Tasks that were open at the end of each day, week or month, and the sum of their estimated time as it is now. |
| Burnup | `burnup` | Tasks that were completed at the end of each day, week or month, and beside them the scope of the project: completed and open ones together, without cancelled ones. |

## Parts of the dashboard

Each person adds them with "Arrange". Somebody who sees neither orders nor products has the first three and the completed ones from the beginning. A part counts what its reader sees, without archived tasks, and its button opens exactly the tasks that it counted.

| Part | Key | What it counts |
| --- | --- | --- |
| My tasks today | `tasksToday` | Open tasks for which the reader is responsible and that are due today |
| Overdue tasks | `tasksOverdue` | Open tasks whose due time has passed |
| Due in the next 7 days | `tasksUpcoming` | Open tasks that are due today or in the six days after it |
| Blocked tasks | `tasksBlocked` | Tasks with a status that means "blocked" |
| Recently completed tasks | `tasksDone` | Completed tasks, the newest first |
| Waiting for your approval | `tasksAwaiting` | Decisions that the reader can take now, also for somebody whom they stand in for, the oldest first and at most 200. Needs `Tasks:Approve` |
| Open tasks by priority, by project | `tasksPriority`, `tasksProject` | Open tasks of each group |
| Tasks by status | `tasksStatus` | All tasks of each meaning of a status |
| Open work by person | `tasksWorkload` | Open tasks of each main responsible person, in the order of the names |
| Progress of projects | `tasksProgress` | Completed tasks of all tasks, for the five open projects with the nearest target day |
| Completed tasks over time | `tasksTrend` | The report `ontime` over the period of the dashboard. Needs `Tasks:Reports` |
| Estimated against recorded time | `tasksTime` | The report `estimates` over the period of the dashboard. Needs `Tasks:Reports` |

## Another report

Whoever builds one registers a `TaskReport` (`Reports/TaskReport.cs`) with its conditions, numbers and formula. The page, filters, way to the tasks and export come with it. The test `TaskReportTests.cs` asks for the formula in this file.
