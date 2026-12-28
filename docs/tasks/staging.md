# Checks on staging

Delivered is not verified. A line is ticked only by somebody who did it there, with the day and the version. Staging stands behind a password that only the owner has, so automatic tests on GitHub do not count here.

| Check | Delivered | Verified |
| --- | --- | --- |
| The update ran, `/health` is well, and every older page opens | | |
| On the page of the roles the group "Task management" can be given, and no role has it by itself | | |
| `/tasks`: each number opens a list with as many tasks | | |
| `/tasks/mine`: a new task with Alt+N, completing it and undoing that | | |
| `/tasks/{id}`: changing a field in both layouts, and saving in two windows at once | | |
| `/tasks/time`: start the timer, close the browser, open it again, stop it | | |
| `/tasks/workload`: with an account that leads a team, see the planned work of its people, open one, change the week | | |
| `/tasks/time`: hand in a week, send it back with another account, hand it in again, approve it | | |

Each phase adds its lines when it is delivered.

Invented data comes only with the command `demo-data`, which needs the owner's own words. So does `demo-tasks`, which adds two invented projects, one in Arabic and one in English, to a database with `demo-data`. If the invented roles there are older than the rights of the tasks, it says which rights they lack and changes nothing; `demo-tasks --with-rights` gives them. `demo-tasks --remove` takes both projects away again, with everything in them. The audit log keeps its entries.
