# Task management: guide for administrators

[العربية](administrators.ar.md) · [Guide for people](people.en.md)

Task management is a free part of Lozema. It needs no license, no activation and no service outside, and there is no limit to tasks, people or projects.

## First steps

After the update no role has the rights to tasks, except the administrator. So:

1. Open the page of the roles and choose a role.
2. Give it what it needs from **Task management** and **Time spent on tasks**.
3. Sign in with an account of that role and look at what it sees.

## A proposal for the rights

| Right | Viewer | Employee | Team lead |
| --- | --- | --- | --- |
| Open task management `Tasks:View` | ✓ | ✓ | ✓ |
| Add tasks `Tasks:Create` | | ✓ | ✓ |
| Change own tasks `Tasks:EditOwn`, which includes recording time | | ✓ | ✓ |
| Assign to others `Tasks:Assign` | | ✓ | ✓ |
| Archive and restore `Tasks:Archive`, `Tasks:Restore` | | ✓ | ✓ |
| Change tasks of the team and the project `Tasks:EditTeam`, `Tasks:EditProject` | | | ✓ |
| Projects and teams `Tasks:Projects`, `Tasks:Teams` | | | ✓ |
| Approve hours `TaskTime:Review` | | | ✓ |
| Workload `TaskTime:Workload` | | | ✓ |

Take care with these:

- **`Tasks:All`** sees and manages all tasks and projects, except private tasks and personal projects.
- **`Tasks:Delete`** removes archived tasks for good. There is no way back.
- **`TaskTime:Correct`** changes hours that were handed in or approved. The person is told.

What each right means exactly: [table of rights](../permissions.md).

## Teams and leads

Approval and workload follow the teams: a lead sees only the members of the teams they lead. The hours of somebody without a team are approved only by a person with `TaskTime:Review` and `Tasks:All`.

Nobody approves their own hours, not even an administrator. If a team has one lead, give it a second one, or a person with `Tasks:All` who approves the hours of the lead.

## Work days

The workload counts with the work days, the hours of a day and the holidays of the company. At the start these are Sunday to Thursday with eight hours. The week of the time page begins on the same day. There are no hours or leave for single people yet.

## Privacy

- A private task is seen by its owner alone, not by an administrator. The audit log names only its number.
- A task that somebody may not see gives the same answer as one that does not exist.
- Taking away a right, or taking somebody out of a team, holds from their next request, also while they are signed in.
- Every change of tasks and hours is in the audit log.

## Modules

A module can declare its kinds of record. Tasks can then be linked to them and show on their page. You set nothing up: whoever may open the page of the record can link a task that they may change. When a module does not answer, the task goes on working. For developers: [integration](../integration.md).

## Updating and going back

The update adds tables and changes nothing in orders or products. Make a backup before each update. Going back past the update that added the tables of the tasks loses what was written in them, so restore the backup and do not remove tables by hand.
