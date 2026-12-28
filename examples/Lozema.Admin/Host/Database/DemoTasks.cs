using System.Data;
using Lozema.Admin.Administration;
using Lozema.Admin.Approvals;
using Lozema.Admin.Tasks;
using Lozema.Admin.Host.Services;

namespace Lozema.Admin.Host.Database;

/// <summary>
/// Two invented projects, one in Arabic and one in English, for a database that has the invented people of <see cref="DemoData"/>. Everything is written
/// by the same services as the work of real people, and each step by a person who has the right to it, so nobody else is told about anything.
/// The projects can be told from real ones by their codes together with their owner, and <see cref="Remove"/> takes them away again.
/// </summary>
public sealed class DemoTasks(ISqlConnections connections, IConfiguration settings, IHostEnvironment environment, TaskActors actors, TeamDesk teams, ProjectDesk projects, TaskDesk desk,
    ChecklistDesk checklists, DependencyDesk dependencies, TaskComments comments, SeriesDesk series, TimeDesk time, ApprovalDesk approvals, TimeProvider clock)
{
    public static IReadOnlyList<string> Codes { get; } = ["DEMOSHOP", "DEMOSITE"];
    private const string TeamName = "فريق الافتتاح التجريبي", Zone = "Africa/Cairo";

    /// <summary>What the two people need for it.</summary>
    private static IEnumerable<(string Role, string Right)> Needed =>
        from account in Enumerable.Range(0, 2) from right in DemoData.Rights[account] where right.StartsWith("Task", StringComparison.Ordinal) select (DemoData.Accounts[account].Role, right);

    /// <param name="Due">In days from today.</param>
    /// <param name="Hours">What was recorded, in minutes.</param>
    private sealed record Work(string Title, string State, string Priority, int Start, int Due, int Estimate, int Hours = 0, bool IsManagers = false, int? Under = null, int? After = null, int? Section = null);

    private sealed record Story(string Code, string Name, string About, string[] Sections, string Milestone, Work[] Work, string List, string[] Items, string Question, string Answer, string Ask);

    private static readonly Story[] Stories =
    [
        new(Codes[0], "افتتاح المعرض الجديد (تجريبي)", "مشروع تجريبي ببيانات غير حقيقية.", ["المكان", "الدعاية"], "يوم الافتتاح",
        [
            new("استلام مفاتيح المكان", TaskState.Done, TaskPriority.High, -20, -18, 60, 45, IsManagers: true, Section: 0),
            new("دهان الجدران", TaskState.Done, TaskPriority.Normal, -17, -12, 960, 1110, After: 0, Section: 0),
            new("تركيب لافتة المعرض", TaskState.Active, TaskPriority.High, -4, 3, 480, 180, After: 1, Section: 0),
            new("تأجير سلم", TaskState.Done, TaskPriority.Low, -4, -3, 30, 20, Under: 2),
            new("توصيل إضاءة اللافتة", TaskState.ToDo, TaskPriority.Normal, 4, 6, 240, After: 2, Section: 0),
            new("ترتيب المنتجات على الأرفف", TaskState.Backlog, TaskPriority.Normal, 7, 12, 720, After: 4, Section: 0),
            new("تصميم بطاقة الدعوة", TaskState.Review, TaskPriority.Normal, -6, -1, 300, 330, Section: 1),
            new("إرسال الدعوات للعملاء", TaskState.Waiting, TaskPriority.Urgent, 1, 5, 120, After: 6, Section: 1),
            new("حجز المصور", TaskState.ToDo, TaskPriority.Low, 2, 9, 60, IsManagers: true, Section: 1),
            new("متابعة أعمال الأسبوع", TaskState.ToDo, TaskPriority.Normal, 0, 4, 60, IsManagers: true),
        ], "قبل تركيب اللافتة", ["قياس الواجهة", "موافقة الجيران", "فصل الكهرباء"], "هل يناسبك الخميس لتركيب اللافتة؟", "نعم، الخميس مناسب بعد العصر.", "ألوان اللافتة وحجمها"),
        new(Codes[1], "Website refresh (demo)", "A demonstration project with invented data.", ["Content", "Launch"], "Go live",
        [
            new("List the pages we keep", TaskState.Done, TaskPriority.Normal, -25, -20, 240, 200, Section: 0),
            new("Write the new home page", TaskState.Done, TaskPriority.High, -19, -11, 600, 780, After: 0, Section: 0),
            new("Photograph the products", TaskState.Active, TaskPriority.Normal, -8, -2, 480, 300, Section: 0),
            new("Retouch the photographs", TaskState.ToDo, TaskPriority.Normal, 1, 5, 360, Under: 2),
            new("Translate the pages into Arabic", TaskState.Active, TaskPriority.High, -5, 6, 900, 420, After: 1, Section: 0),
            new("Check the pages on a phone", TaskState.Blocked, TaskPriority.Normal, 3, 8, 180, After: 4, Section: 1),
            new("Approve the final texts", TaskState.Review, TaskPriority.Urgent, 0, 2, 60, 30, Section: 1),
            new("Move the address to the new site", TaskState.Backlog, TaskPriority.High, 9, 10, 60, IsManagers: true, After: 5, Section: 1),
            new("Send the newsletter", TaskState.Backlog, TaskPriority.Low, 11, 13, 90, After: 7, Section: 1),
            new("Weekly look at the visitors", TaskState.ToDo, TaskPriority.Low, 0, 3, 30, IsManagers: true),
        ], "Before the photographs", ["Clean the products", "Charge the camera", "Prepare the white background"], "Can you finish the photographs this week?", "Yes, only the last shelf is missing.", "The texts of the home page"),
    ];

    /// <summary>Returns the numbers of the new projects, or none when they are here already.</summary>
    /// <param name="withRights">
    /// Gives the invented roles what this version gives them in a new database. Without it nothing about roles changes, and roles from an older version are
    /// refused with the names of the rights that they lack.
    /// </param>
    public IReadOnlyList<int> Add(bool withRights = false)
    {
        MustBeForTests();
        using var connection = connections.NewFor<UserRow>();
        using var work = new UnitOfWork(connection);
        var (manager, editor) = (PersonOf(connection, 0), PersonOf(connection, 1));
        connection.Execute("""LOCK TABLE "Projects" IN SHARE ROW EXCLUSIVE MODE""");
        if (Ours(connection, manager.UserId).Length > 0)
            return [];
        var missing = connection.Query<(int RoleId, string Right)>("""
            SELECT r."RoleId", n."Right" FROM unnest(@roles, @rights) n ("Role", "Right") JOIN "Roles" r ON r."RoleKey" = n."Role"
            WHERE NOT EXISTS (SELECT 1 FROM "RolePermissions" p WHERE p."RoleId" = r."RoleId" AND p."PermissionKey" = n."Right")
            """, new { roles = Needed.Select(one => one.Role).ToArray(), rights = Needed.Select(one => one.Right).ToArray() }).ToList();
        if (missing.Count > 0 && !withRights)
            throw new ValidationError("DemoRightsNeeded", $"The invented roles are from an older version and lack: {string.Join(", ", missing.Select(one => one.Right).Distinct())}. Give them these rights, or add --with-rights.");
        foreach (var (role, right) in missing)
            connection.Insert(new RolePermissionRow { RoleId = role, PermissionKey = right });
        (manager, editor) = (PersonOf(connection, 0), PersonOf(connection, 1));
        var team = teams.Save(work, manager, null, new()
        {
            ArabicName = TeamName, EnglishName = "Demo opening team", Members = [new() { UserId = manager.UserId, IsLead = true }, new() { UserId = editor.UserId }],
        }, null);
        var made = Stories.Select(story => Tell(work, story, manager, editor, team)).ToList();
        work.Commit();
        return made;
    }

    /// <summary>Deletes the two projects with everything in them, also what somebody added to them later. The audit log keeps its entries. Returns how many tasks went.</summary>
    public int Remove()
    {
        MustBeForTests();
        using var connection = connections.NewFor<UserRow>();
        using var work = new UnitOfWork(connection);
        var ours = Ours(connection, PersonOf(connection, 0).UserId);
        var tasks = connection.Query<int>("""SELECT "TaskId" FROM "Tasks" WHERE "ProjectId" = ANY(@ours)""", new { ours }).ToArray();
        // These do not go with their task by themselves. The rest does.
        connection.Execute($"""
            DELETE FROM "Approvals" WHERE "Subject" = '{TaskSubject.Named}' AND "SubjectId" = ANY(@tasks);
            DELETE FROM "Notices" WHERE "Subject" = '{TaskSubject.Named}' AND "SubjectId" = ANY(@tasks);
            DELETE FROM "TaskTimers" WHERE "TaskId" = ANY(@tasks);
            DELETE FROM "TimeEntries" WHERE "TaskId" = ANY(@tasks);
            DELETE FROM "TaskSeries" WHERE "SeriesId" IN (SELECT "SeriesId" FROM "TaskOccurrences" WHERE "TaskId" = ANY(@tasks));
            DELETE FROM "Tasks" WHERE "TaskId" = ANY(@tasks);
            DELETE FROM "Projects" WHERE "ProjectId" = ANY(@ours);
            """, new { tasks, ours });
        // The team stays when somebody gave it other work.
        connection.Execute("""
            DELETE FROM "Teams" t WHERE t."ArabicName" = @TeamName AND NOT EXISTS (SELECT 1 FROM "Tasks" WHERE "TeamId" = t."TeamId") AND NOT EXISTS (SELECT 1 FROM "ProjectTeams" WHERE "TeamId" = t."TeamId")
            """, new { TeamName });
        work.Commit();
        return tasks.Length;
    }

    private int Tell(UnitOfWork work, Story story, TaskActor manager, TaskActor editor, int team)
    {
        var connection = work.Connection;
        var today = time.Today(ReaderZone.Of(Zone));
        var id = projects.Create(work, manager, new()
        {
            Code = story.Code, Name = story.Name, Description = story.About, Status = ProjectStatus.Active, Visibility = ProjectVisibility.Team, ManagerId = manager.UserId,
            StartDate = today.AddDays(-25), TargetDate = today.AddDays(14), Teams = [new() { TeamId = team, Role = ProjectRole.Member }],
            Members = [new() { UserId = editor.UserId, Role = ProjectRole.Member }],
            Sections = [.. story.Sections.Select(name => new ProjectPart { Name = name })], Milestones = [new() { Name = story.Milestone, DueDate = today.AddDays(14) }],
        });
        var project = ProjectDesk.Seen(connection, manager, id)!;
        var statuses = connection.Query<(string State, int StatusId)>("""SELECT "Category", min("StatusId") FROM "TaskStatuses" WHERE "WorkflowId" = @WorkflowId GROUP BY "Category" """, new { project.WorkflowId })
            .ToDictionary(one => one.State, one => one.StatusId);

        var ids = new List<int>();
        foreach (var one in story.Work)
        {
            var wish = new TaskRow
            {
                Title = one.Title, ProjectId = id, Visibility = TaskVisibility.Project, TeamId = team, Priority = one.Priority, AssigneeId = one.IsManagers ? manager.UserId : editor.UserId,
                StartDate = today.AddDays(one.Start), DueDate = today.AddDays(one.Due), TimeZone = Zone, EstimatedMinutes = one.Estimate, MilestoneId = project.Milestones![0].Id,
            };
            if (one.Under is int parent)
                wish.ParentId = ids[parent];
            if (one.Section is int section)
                wish.SectionId = project.Sections![section].Id;
            var task = desk.Create(work, manager, wish);
            if (one.After is int before)
                dependencies.Add(work, manager, task, ids[before], DependencyKind.FinishToStart, 0);
            if (one.Hours > 0)
                time.Create(work, one.IsManagers ? manager : editor, new TimeWish { TaskId = task, Day = today.AddDays(Math.Min(one.Due, 0)), Minutes = one.Hours, IsBillable = !one.IsManagers }, ReaderZone.Of(Zone));
            ids.Add(task);
        }

        // The list of things to check, a question with its answer, and an approval, all about the third task, which is under way.
        var main = ids[2];
        var list = checklists.AddList(work, manager, main, story.List);
        var items = story.Items.Select(title => checklists.AddItem(work, manager, list, new() { Title = title, AssigneeId = editor.UserId })).ToList();
        checklists.Tick(work, editor, items[0], true);
        var question = comments.Add(work, manager, main, new() { Html = $"<p>{story.Question}</p>", Mentions = [editor.UserId] });
        comments.Add(work, editor, main, new() { Html = $"<p>{story.Answer}</p>", ParentId = question });
        series.Save(work, manager, ids[^1], new RecurrenceRule { Unit = RecurrenceUnit.Week }, Zone, 7, null);

        // Subtasks first, because a task may wait for them.
        foreach (var at in Enumerable.Range(0, ids.Count).OrderBy(at => story.Work[at].Under is null))
            if (story.Work[at].State != TaskState.ToDo)
                desk.Update(work, manager, ids[at], new() { StatusId = statuses[story.Work[at].State] }, null);
        // It was finished on its day and not all of it today, or the reports would show one tall bar.
        for (var at = 0; at < ids.Count; at++)
            connection.Execute("""UPDATE "Tasks" SET "InsertDate" = @begun, "CompletedDate" = CASE WHEN "CompletedDate" IS NULL THEN NULL ELSE @ended::timestamptz END WHERE "TaskId" = @id""", new
            {
                id = ids[at], begun = clock.GetUtcNow().AddDays(Math.Min(story.Work[at].Start, 0) - 1), ended = clock.GetUtcNow().AddDays(Math.Min(story.Work[at].Due, 0)),
            });

        approvals.Ask(work, approvals.Of(connection, editor.UserId), TaskSubject.Named, main, [manager.UserId], false, story.Ask);
        return id;
    }

    private TaskActor PersonOf(IDbConnection connection, int account)
    {
        var id = connection.Query<int?>("""SELECT "UserId" FROM "Users" WHERE "Username" = @Username""", new { DemoData.Accounts[account].Username }).FirstOrDefault()
            ?? throw new ValidationError("DemoPeopleNeeded", "The invented projects belong to the invented people. Run the command demo-data first.");
        return actors.Of(connection, id);
    }

    private static int[] Ours(IDbConnection connection, int owner) =>
        [.. connection.Query<int>("""SELECT "ProjectId" FROM "Projects" WHERE "Code" = ANY(@codes) AND "OwnerId" = @owner AND "InsertUserId" = @owner""", new { codes = Codes.ToArray(), owner })];

    private void MustBeForTests()
    {
        if (!settings.GetValue<bool>("Database:AllowDemoData"))
            throw new ValidationError("DemoDataNotAllowed", "Invented projects are only for test databases. Set Database:AllowDemoData to true for this one.");
        if (environment.IsProduction())
            throw new ValidationError("DemoDataInProduction", "Invented projects are never added in the environment Production.");
    }
}
