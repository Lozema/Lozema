# Task management

A part of the free core, ordered by the owner on 2026-12-24. It needs no license, no other repository and no service outside. Its phases TM-00 to TM-20 are planned and counted apart from the 54 build tasks.

| Document | What it says |
| --- | --- |
| [guide for people](guide/people.en.md), [دليل إدارة المهام](guide/people.ar.md) | How to work with the pages, in both languages |
| [guide for administrators](guide/administrators.en.md), [دليل المسؤول](guide/administrators.ar.md) | Rights to give, teams, work days, privacy, updating |
| [backlog.md](backlog.md) | Every task with its dependencies, conditions, source, tests and evidence, and the critical path |
| [matrix.md](matrix.md) | The state of each task, with nine states that never stand for each other |
| [architecture.md](architecture.md) | Parts, borders, who owns which folder, what is reused |
| [database.md](database.md) | Tables, keys and what the database refuses by itself |
| [api.md](api.md) | The services and what they answer |
| [metrics.md](metrics.md) | Every report with its formula |
| [permissions.md](permissions.md) | Rights, and who sees and changes what |
| [comments-files.md](comments-files.md) | Comments, internal notes and files: rights, services, what holds always |
| [notices.md](notices.md) | Who hears what, reminders, quiet hours and summaries |
| [approvals.md](approvals.md) | Asking for approval, who decides, stand-ins, use by other modules |
| [automation.md](automation.md) | Rules on tasks: triggers, actions, safeguards, whose rights |
| [integration.md](integration.md) | How a module makes its records something that tasks belong to, and how a part listens to changes |
| [decisions.md](decisions.md) | What was assumed or decided without asking, and what other products do |
| [performance.md](performance.md) | Budgets, written before anything was measured |
| [limitations.md](limitations.md) | What does not work or was not tried |
| [paused.md](paused.md) | What is open in each phase and what comes next, after the pause of 2026-12-24 to 2026-12-28 |
| [staging.md](staging.md) | What to check on staging |

The backlog and the matrix are made from `backlog/`, one file for each phase. After a change there: `pnpm tasks:docs`. The check `pnpm check:tasks` refuses unknown dependencies, circles, missing fields, and files that a finished task names and that do not exist.
