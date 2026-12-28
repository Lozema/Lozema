# Speed of the task management

These budgets were written on 2026-12-24, before the first measurement (TM-19). A budget is not raised because a measurement misses it; a miss is repaired or named here. [What was measured](#measured) stands below: the list, the search, groups, the board, one task and changes. The timeline, the calendar and the dependencies have only [a first look](#a-first-look-2026-12-24); the dashboard and the reports are **not measured yet**.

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
| Longest single piece of work while dragging, middle of five drags | 0 ms, once 55 ms | 50 ms |
| Answer to a press on a card on a phone, processor four times slower | 128 to 184 ms | 200 ms |
| Growth of memory after 50 tasks were opened and closed | 0.8 MB | 10 MB |
| Scripts of the heaviest page | 102,274 bytes | 102,400 bytes |

On a wide window with the processor four times slower the same press takes 280 ms. The budget is for a phone.

Questions to the database, for 1 task and for 100: list 7, groups 8, board 10, counted on 2026-12-28 (`TaskQuestionsTests`).

## Measure again

```
export LOZEMA_TEST_DATABASE="Host=localhost;Port=5432;Database=lozema_test;Username=…;Password=…"
node tests/performance/tasks/tasks.mjs fill 100000
node tests/performance/tasks/tasks.mjs measure 100000
node tests/performance/tasks/tasks.mjs drop 100000
```

It accepts only a database on the same machine that it made itself. Filling 500,000 tasks took 108 seconds. The full table goes to `artifacts/performance/`.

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
