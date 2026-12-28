# Speed of the task management

These budgets were written on 2026-12-24, before the first measurement (TM-19). A budget is not raised because a measurement misses it; a miss is repaired or named here. [What was measured](#measured) stands below: the list, the search, groups, the board, one task and changes. The timeline, the dashboard and the reports were measured [on 2026-12-28](#timeline-dashboard-and-reports-2026-12-28). The calendar and the dependencies have only [a first look](#a-first-look-2026-12-24).

## Budgets

Time of the server for one request, measured at the service, 95 of 100 requests. A person with ordinary rights, 50 projects and 10 teams, and an administrator, each apart.

| Request | 10,000 and 100,000 tasks | 500,000 and 1,000,000 tasks |
| --- | --- | --- |
| List, 50 rows, any filter and order of the page | 100 ms | 300 ms |
| Search with words or `T-1042` | 200 ms | 500 ms |
| Counts of "My tasks" | 100 ms | 300 ms |
| Board, first cards of all columns with totals | 250 ms | 500 ms |
| One task with everything the panel shows | 100 ms | 100 ms |
| Create, change, move | 100 ms | 150 ms |
| 200 tasks at once | 2 s | 3 s |
| One part of the dashboard | 250 ms | 1 s |
| One report over a year | 1 s | 3 s |
| Timeline, 500 rows | 300 ms | 500 ms |

The middle of all requests stays below half of these, and 99 of 100 below twice.

| In the browser | Budget |
| --- | --- |
| Largest content of a page, 390 by 844, as in [ACCESSIBILITY-AND-SPEED.md](../ACCESSIBILITY-AND-SPEED.md) | 2,500 ms |
| Movement of the layout | 0.1 |
| Answer to a press, slowed to a weak phone | 200 ms |
| Board with 8 columns and 400 cards ready | 500 ms |
| Timeline with 500 rows ready | 500 ms |
| Longest single piece of work while dragging | 50 ms |
| Scripts of a page | 102,400 bytes |
| Styles of a page | 30 KB |
| Growth of memory after 50 tasks were opened and closed | 10 MB |

Questions to the database: at most 12 for a request, and the same number for 1 row and for 100.

## Conditions

Every measurement names processor, memory, disk, PostgreSQL and its settings, the number of tasks, how many people ask at once, and the first request after a start apart from the others. The data is invented, the same each time, and stands in a database of its own. The program refuses any other. It never runs against staging or production.

## Measured

On 2026-12-24 with `tests/performance/tasks/tasks.mjs`: Intel Xeon at 2.10 GHz, 4 cores, 16 GB, PostgreSQL 16.16 with `shared_buffers` 1 GB, application and database on the same cloud machine. 90 lines for each size: 45 requests of an administrator and of a person with ordinary rights, each 20 times one after the other, and once more 4 at a time. A line is inside only when 95 % stay below the budget, the middle below half of it, and 99 % below twice.

| Tasks | Inside | Missed only in the middle | 95 % over the budget |
| --- | --- | --- | --- |
| 10,000 | 88 of 90 | | 200 at once |
| 100,000 | 77 of 90 | 11 lines | 200 at once |
| 500,000 | 81 of 90 | 9 lines | |
| 1,000,000 | 70 of 90 | 16 lines | Groups by due day and by tag, search with subtasks, board of everything with lanes of people |

100,000 was measured after own fields came into the lists, the other sizes before. At 1,000,000 a second run of the list, the board and the groups, after fewer questions to the database, had 45 of 60 lines inside.

The slowest at 1,000,000 tasks, 95 of 100 requests, one after the other:

| Request | Administrator | Person | Budget |
| --- | --- | --- | --- |
| Board of everything, lanes of people | 659 ms, later 609 ms | 368 ms | 500 ms |
| Search with subtasks | 393 ms | 673 ms | 500 ms |
| Groups by due day | 519 ms | 370 ms | 500 ms |
| Groups by tag | 425 ms | 515 ms | 500 ms |
| List by the name of a person | 253 ms | 266 ms | 300 ms |
| 200 tasks at once | 2,501 ms | 2,722 ms | 3,000 ms |

200 tasks at once need 2.1 to 2.9 seconds at every size, because each task keeps its own rules, history and refusal. The budget is 2 seconds up to 100,000 tasks.

With 4 people at the same moment the slowest lines take about twice as long, because the machine has 4 cores for the database, the application and the program that asks.

| In the browser, `tests/app/tasks-speed.test.ts` | Measured | Budget |
| --- | --- | --- |
| Board of 8 columns and 400 cards ready after the answer | 321 ms | 500 ms |
| Longest single piece of work while a card is dragged, middle of five drags | 0 ms | 50 ms |
| Timeline of 520 tasks, its first bars drawn after the answer with 500 | 52 ms | 500 ms |
| Longest single piece of work while a bar of the timeline is dragged | 0 ms | 50 ms |
| Longest single piece of work while a task is dragged on the calendar, 520 tasks in a month | 0 ms | 50 ms |
| Answer to a press on the timeline and on the calendar on a phone, processor four times slower | 56 to 72 ms, 64 to 144 ms | 200 ms |
| Answer to a press on a card on a phone, processor four times slower | 128 to 184 ms | 200 ms |
| Growth of memory after 50 tasks were opened and closed | 0.8 MB | 10 MB |
| Scripts of the heaviest page | 102,274 bytes | 102,400 bytes |

0 ms means that no piece of work reached 50 ms, because the browser tells only those. Before 2026-12-28 a drag of a card had 51 to 55 ms: with less motion asked for, the framework gives every element a transition of 1 ms, and each card out of sight was styled for it.

On a wide window with the processor four times slower the same press takes 280 ms. The budget is for a phone.

Opening each of the 17 pages of the tasks on a phone for the first time, 390 by 844 and 10 Mbit/s, with `tests/app/speed.test.ts` on 2026-12-28: the largest content after 540 to 1,584 ms (budget 2,500), movement of the layout 0 to 0.072 (budget 0.1), all scripts 404 to 418 KB (budget 420), styles 25 to 30 KB (budget 30). Until then only the list, the board and the archive were measured. The calendar moved by 0.464 and had 421 KB: its fields and its days now appear together, and the part that pulls tasks is loaded only where something can be pulled.

Questions to the database, for 1 task and for 100: list 7, groups 8, board 10, counted on 2026-12-28 (`TaskQuestionsTests`).

## Timeline, dashboard and reports, 2026-12-28

Same program and same kind of machine (Intel Xeon at 2.30 GHz, 4 cores, 16 GB), PostgreSQL 18.7 with `shared_buffers` 1 GB. The data now has a history, hours, comments, dependencies and approvals as well, and one project of about 3,000 tasks. The dashboard is asked with the questions of the page itself, for its longest period of a year. Every report is asked over a year in its first two groupings, and the timeline for the large project. 88 lines for each size: 44 requests of an administrator and of a person with ordinary rights.

| Tasks | Rounds for each line | Inside | Missed only in the middle | 95 % over the budget |
| --- | --- | --- | --- | --- |
| 100,000 | 20 | 88 of 88 | | |
| 1,000,000 | 8 | 81 of 88 | 7 lines | |

10,000 and 500,000 were not measured for these. With 8 rounds the 95 % are the slowest of the eight. The older lines above were not measured again with the new data.

What missed at 1,000,000. The middle should stay below half of the budget:

| Request | Who | 50 % | 95 % | Budget |
| --- | --- | --- | --- | --- |
| Dashboard, estimated and recorded time over a year | Administrator | 795 ms | 913 ms | 1,000 ms |
| Report: time in work, by month | Administrator | 1,972 ms | 2,485 ms | 3,000 ms |
| Report: time in work, by project | Administrator | 2,092 ms | 2,532 ms | 3,000 ms |
| Report: blocked time, by project | Administrator | 1,534 ms | 1,867 ms | 3,000 ms |
| Report: blocked time, by team | Administrator | 1,616 ms | 1,749 ms | 3,000 ms |
| Report: time in work, by month | Person | 1,531 ms | 2,133 ms | 3,000 ms |
| Report: time in work, by project | Person | 1,512 ms | 1,849 ms | 3,000 ms |

These read the history or the hours of every finished task of the year. With 4 people at the same moment the part of the dashboard takes 1,720 ms, and no report more than 2,831 ms among these seven. At 100,000 tasks the slowest of all 88 lines is the time in work with 192 ms, and 500 rows of the timeline come in 36 ms.

## Measure again

```
export LOZEMA_TEST_DATABASE="Host=localhost;Port=5432;Database=lozema_test;Username=…;Password=…"
node tests/performance/tasks/tasks.mjs fill 100000
node tests/performance/tasks/tasks.mjs measure 100000
node tests/performance/tasks/tasks.mjs drop 100000
```

It accepts only a database on the same machine that it made itself. Filling 1,000,000 tasks took 194 seconds. `ONLY='Report|Dashboard'` measures only some lines, and `ROUNDS=8` asks fewer times. The full table goes to `artifacts/performance/`.

## A first look, 2026-12-24

One person, one request at a time, through the web server of the tests; cloud container with 4 cores, PostgreSQL 16 without writing to the disk at once. 100,000 tasks, 9,500 of them in one project, 5,000 dependencies. Middle of the requests after the first one, with the first one in brackets. It says that nothing is far from its budget, not that the budgets are kept.

| Request | Time |
| --- | --- |
| Tree of 2,000 subtasks | 285 ms (422) |
| Timeline, 500 of 9,500 rows | 78 ms (178) |
| Critical path of 9,500 tasks | 68 ms (124) |
| Calendar of five weeks, 1,000 tasks | 56 ms (109) |
| Preview of new dates for a chain of 10 | 26 ms (59) |
| New dependency in a chain of 5,000 | 43 ms (76) |
