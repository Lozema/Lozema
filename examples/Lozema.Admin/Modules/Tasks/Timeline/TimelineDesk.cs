using System.Data;
using Lozema.Admin.Host.Services;

namespace Lozema.Admin.Tasks;

[NestedLocalTexts(Prefix = "Site.TaskRules.Timeline.")]
public static class TimelineTexts
{
    public static readonly LocalText NothingToMove = "لا توجد تواريخ جديدة.";
    public static readonly LocalText TooMany = "التغيير يشمل أكثر من {0} مهمة. غيّر أقل في المرة الواحدة.";
    public static readonly LocalText TooLarge = "لا يعرض المخطط الزمني أكثر من {0} مهمة في المشروع.";
    public static readonly LocalText NoSuchBaseline = "هذه الخطة المرجعية غير موجودة.";
    public static readonly LocalText SameName = "توجد خطة مرجعية بهذا الاسم.";
    public static readonly LocalText TooManyBaselines = "للمشروع {0} خطة مرجعية بحد أقصى.";
}

public sealed class TimelineRequest : ServiceRequest
{
    public int ProjectId { get; set; }
    public int Skip { get; set; }
    public int Take { get; set; }
    /// <summary>For which day today is.</summary>
    public string? TimeZone { get; set; }
    /// <summary>Leaves out what is completed or cancelled.</summary>
    public bool OnlyOpen { get; set; }
    /// <summary>Adds the dates that a baseline kept.</summary>
    public int? BaselineId { get; set; }
}

/// <summary>One line of the timeline.</summary>
public sealed class TimelineTask
{
    public int TaskId { get; set; }
    /// <summary>The nearest task above it that is on the timeline.</summary>
    public int? ParentId { get; set; }
    /// <summary>1 for a task under no other.</summary>
    public int Level { get; set; }
    public bool HasSubtasks { get; set; }
    /// <summary>That of the first task above it, so a tree is never torn apart.</summary>
    public int? SectionId { get; set; }
    public string Title { get; set; } = "";
    public string Kind { get; set; } = "";
    public string StatusName { get; set; } = "";
    public string StatusTone { get; set; } = "";
    public string State { get; set; } = "";
    public string Priority { get; set; } = "";
    public int? AssigneeId { get; set; }
    public string? AssigneeName { get; set; }
    public DateOnly? StartDate { get; set; }
    public DateOnly? DueDate { get; set; }
    public int Progress { get; set; }
    public bool IsOverdue { get; set; }
    public DateOnly? BaselineStart { get; set; }
    public DateOnly? BaselineDue { get; set; }
    public int Version { get; set; }
    public bool MayEdit { get; set; }
}

public sealed class TimelineLink
{
    public int DependencyId { get; set; }
    public int BeforeId { get; set; }
    public int TaskId { get; set; }
    public string Kind { get; set; } = "";
    public int LagDays { get; set; }
}

public sealed class TimelinePart
{
    public int Id { get; set; }
    public string Name { get; set; } = "";
    public DateOnly? DueDate { get; set; }
    public DateOnly? CompletedDate { get; set; }
}

public sealed class TimelineResponse : ServiceResponse
{
    /// <summary>In the order in which they are read: by section, each task before everything under it.</summary>
    public required IReadOnlyList<TimelineTask> Tasks { get; init; }
    public required int TotalCount { get; init; }
    /// <summary>Every link of these tasks whose other end the reader sees in this project.</summary>
    public required IReadOnlyList<TimelineLink> Links { get; init; }
    public required IReadOnlyList<TimelinePart> Sections { get; init; }
    public required IReadOnlyList<TimelinePart> Milestones { get; init; }
    /// <summary>The first and the last date of all of them, for the length of the scale.</summary>
    public DateOnly? First { get; init; }
    public DateOnly? Last { get; init; }
    public required DateOnly Today { get; init; }
    public required DaysOff DaysOff { get; init; }
    /// <summary>May keep and remove baselines.</summary>
    public required bool MayManage { get; init; }
}

public sealed class NewDates
{
    public int TaskId { get; set; }
    public DateOnly? StartDate { get; set; }
    public DateOnly? DueDate { get; set; }
    /// <summary>Of the task as the person saw it. Needed to apply.</summary>
    public int? Version { get; set; }
}

public sealed class NewDatesRequest : ServiceRequest
{
    public List<NewDates>? Moves { get; set; }
}

public sealed class PlannedChange
{
    public required int TaskId { get; init; }
    public required string Title { get; init; }
    public required int Version { get; init; }
    public DateOnly? OldStart { get; init; }
    public DateOnly? OldDue { get; init; }
    public DateOnly? StartDate { get; init; }
    public DateOnly? DueDate { get; init; }
    /// <summary>What the person asked for. The others follow from it.</summary>
    public required bool IsWished { get; init; }
    /// <summary>The reader may not change it, so it stays, and what it waits for ends too late for it.</summary>
    public required bool Stays { get; init; }
    /// <summary>A wished one that begins before something it waits for allows it.</summary>
    public required bool IsTooEarly { get; init; }
}

public sealed class PreviewResponse : ServiceResponse
{
    /// <summary>The wished ones first, then the others in the order in which one follows from the other.</summary>
    public required IReadOnlyList<PlannedChange> Changes { get; init; }
    /// <summary>How many tasks that the reader does not see would begin too early. Private ones of others are never counted.</summary>
    public required int Hidden { get; init; }
}

public sealed class CriticalTask
{
    public required int TaskId { get; init; }
    /// <summary>Work days that it can be late without moving the end.</summary>
    public required int SlackDays { get; init; }
}

public sealed class CriticalResponse : ServiceResponse
{
    /// <summary>Of every open task with a date that the reader sees. None left, or less, is on the critical path.</summary>
    public required IReadOnlyList<CriticalTask> Tasks { get; init; }
    /// <summary>The project has tasks that the reader does not see, so the real path may be another one.</summary>
    public required bool IsPartial { get; init; }
}

/// <summary>TM-12. The plan of a project, and what follows from new dates in it.</summary>
public sealed class TimelineDesk(TaskDesk desk, ITextLocalizer texts, TimeProvider clock)
{
    public const int MostAtOnce = 500, MostTasks = 10_000, MostMoves = 200;

    private static readonly string Open = $"NOT IN ('{TaskState.Done}', '{TaskState.Cancelled}')";

    private sealed class Line
    {
        public int TaskId { get; set; }
        public int? ParentId { get; set; }
        public int? SectionId { get; set; }
        public int SectionPlace { get; set; }
        public bool IsShown { get; set; }
        public DateOnly? First { get; set; }
        public DateOnly? Last { get; set; }
    }

    private sealed record Place(int TaskId, int? ParentId, int Level, int? SectionId, bool HasSubtasks);

    private ProjectLevel MustSee(IDbConnection connection, TaskActor actor, int projectId) => TaskAccess.LevelOf(connection, actor, projectId) ?? throw Refuse("EntityNotFound", null, TaskRuleTexts.NoSuchProject);

    public TimelineResponse Read(IDbConnection connection, TaskActor actor, TimelineRequest request)
    {
        ArgumentNullException.ThrowIfNull(actor);
        ArgumentNullException.ThrowIfNull(request);
        var level = MustSee(connection, actor, request.ProjectId);
        var (zone, now) = (ReaderZone.Of(request.TimeZone), clock.GetUtcNow());
        var today = DateOnly.FromDateTime(TimeZoneInfo.ConvertTime(now, zone).DateTime);
        if (request.BaselineId is not null && !connection.Query<int>("""SELECT 1 FROM "ProjectBaselines" WHERE "BaselineId" = @BaselineId AND "ProjectId" = @ProjectId""", new { request.BaselineId, request.ProjectId }).Any())
            throw Refuse("EntityNotFound", nameof(request.BaselineId), TimelineTexts.NoSuchBaseline);

        var lines = connection.Query<Line>($"""
            SELECT t."TaskId", t."ParentId", t."SectionId", COALESCE(s."Position", -1) AS "SectionPlace", ({TaskAccess.SeesTask(actor, "t")} {(request.OnlyOpen ? $"""AND t."State" {Open}""" : "")}) AS "IsShown",
                COALESCE(t."StartDate", t."DueDate") AS "First", COALESCE(t."DueDate", t."StartDate") AS "Last"
            FROM "Tasks" t LEFT JOIN "ProjectSections" s ON s."SectionId" = t."SectionId" WHERE t."ProjectId" = @ProjectId AND t."ArchivedDate" IS NULL ORDER BY t."Position", t."TaskId" LIMIT {MostTasks + 1}
            """, new { request.ProjectId }).ToList();
        if (lines.Count > MostTasks)
            throw Refuse("TooMany", null, TimelineTexts.TooLarge, MostTasks);
        var shown = InOrder(lines);
        var page = shown.Skip(Math.Max(request.Skip, 0)).Take(request.Take is > 0 and <= MostAtOnce ? request.Take : MostAtOnce).ToList();
        var ids = page.Select(place => place.TaskId).ToArray();
        var tasks = connection.Query<TimelineTask>($"""
            SELECT t."TaskId", t."Title", t."Kind", {TaskDesk.Name("s")} AS "StatusName", s."Tone" AS "StatusTone", t."State", t."Priority", t."AssigneeId", u."DisplayName" AS "AssigneeName", t."StartDate", t."DueDate",
                {SubtaskRules.Progress(actor, "t")}::int AS "Progress", (t."State" {Open} AND CASE WHEN t."DueAt" IS NULL THEN t."DueDate" < @today ELSE t."DueAt" < @now END) IS TRUE AS "IsOverdue",
                b."StartDate" AS "BaselineStart", b."DueDate" AS "BaselineDue", t."Version"
            FROM "Tasks" t JOIN "TaskStatuses" s ON s."StatusId" = t."StatusId" LEFT JOIN "Users" u ON u."UserId" = t."AssigneeId" LEFT JOIN "BaselineTasks" b ON b."TaskId" = t."TaskId" AND b."BaselineId" = @BaselineId
            WHERE t."TaskId" = ANY(@ids)
            """, new { ids, today, now, request.BaselineId }).ToDictionary(task => task.TaskId);
        var rights = TaskAccess.RightsTo(connection, actor, ids);
        foreach (var place in page)
        {
            var task = tasks[place.TaskId];
            (task.ParentId, task.Level, task.SectionId, task.HasSubtasks) = (place.ParentId, place.Level, place.SectionId, place.HasSubtasks);
            task.MayEdit = rights.TryGetValue(place.TaskId, out var own) && own.MayEdit;
        }
        var onIt = shown.Select(place => place.TaskId).ToHashSet();
        var links = connection.Query<TimelineLink>("""
            SELECT "DependencyId", "BeforeId", "TaskId", "Kind", "LagDays"::int AS "LagDays" FROM "TaskDependencies" WHERE "TaskId" = ANY(@ids) OR "BeforeId" = ANY(@ids) ORDER BY "DependencyId"
            """, new { ids }).Where(link => onIt.Contains(link.BeforeId) && onIt.Contains(link.TaskId)).ToList();
        var milestones = connection.Query<TimelinePart>("""
            SELECT "MilestoneId" AS "Id", "Name", "DueDate", "CompletedDate" FROM "ProjectMilestones" WHERE "ProjectId" = @ProjectId ORDER BY "Position", "MilestoneId"
            """, new { request.ProjectId }).ToList();

        var dated = lines.Where(line => onIt.Contains(line.TaskId) && line.First is not null).ToList();
        var days = dated.SelectMany(line => new[] { line.First!.Value, line.Last!.Value }).Concat(milestones.Select(one => one.DueDate).OfType<DateOnly>()).ToList();
        var (first, last) = days.Count == 0 ? (today, today) : (days.Min(), days.Max());
        return new()
        {
            Tasks = [.. page.Select(place => tasks[place.TaskId])], TotalCount = shown.Count, Links = links, Milestones = milestones, Today = today,
            Sections = [.. connection.Query<TimelinePart>("""SELECT "SectionId" AS "Id", "Name" FROM "ProjectSections" WHERE "ProjectId" = @ProjectId ORDER BY "Position", "SectionId" """, new { request.ProjectId })],
            First = days.Count == 0 ? null : first, Last = days.Count == 0 ? null : last, MayManage = level >= ProjectLevel.Manager,
            // Somebody can move and draw a little past both ends.
            DaysOff = DaysOff.Of(WorkDayStore.Read(connection, actor.CompanyId), Earlier(first, today).AddYears(-1), Earlier(today, last) == last ? today.AddYears(2) : last.AddYears(2)),
        };

        static DateOnly Earlier(DateOnly one, DateOnly other) => one < other ? one : other;
    }

    /// <summary>What is under a task that is not shown takes its place, one level higher.</summary>
    private static List<Place> InOrder(List<Line> lines)
    {
        var there = lines.Select(line => line.TaskId).ToHashSet();
        // Under one that went to the archive alone, a task stands for itself.
        var below = lines.ToLookup(line => line.ParentId is int parent && there.Contains(parent) ? parent : 0);
        var order = new List<Place>();
        foreach (var top in below[0].OrderBy(line => line.SectionPlace).ThenBy(line => line.SectionId))
            Put(top, null, 1, top.SectionId);
        return order;

        // Trees are at most ten deep, see TaskDesk.
        void Put(Line line, int? parent, int level, int? section)
        {
            var at = order.Count;
            if (line.IsShown)
                order.Add(new(line.TaskId, parent, level, section, false));
            foreach (var child in below[line.TaskId])
                Put(child, line.IsShown ? line.TaskId : parent, line.IsShown ? level + 1 : level, section);
            if (line.IsShown && order.Count > at + 1)
                order[at] = order[at] with { HasSubtasks = true };
        }
    }

    private sealed class Node
    {
        public int TaskId { get; set; }
        public string Title { get; set; } = "";
        public string Kind { get; set; } = "";
        public DateOnly? StartDate { get; set; }
        public DateOnly? DueDate { get; set; }
        public int Version { get; set; }
        public bool IsSeen { get; set; }
        public bool IsPrivate { get; set; }

        public PlannedTask Plan => new(TaskId, DueDate is null ? null : StartDate, (DueDate ?? StartDate)!.Value, Kind == TaskKind.Milestone);
    }

    /// <summary>What has to move with these dates. It writes nothing.</summary>
    public PreviewResponse Preview(IDbConnection connection, TaskActor actor, IReadOnlyList<NewDates>? moves)
    {
        ArgumentNullException.ThrowIfNull(actor);
        var wishes = Settle(moves).ToDictionary(move => move.TaskId);
        foreach (var id in wishes.Keys)
            desk.Seen(connection, actor, id, null);
        // Everything that waits, over any number of steps, for a wished one, and whatever those wait for.
        var nodes = connection.Query<Node>($"""
            WITH RECURSIVE later AS (
                SELECT unnest(@ids) AS id
                UNION SELECT d."TaskId" FROM "TaskDependencies" d JOIN later l ON d."BeforeId" = l.id JOIN "Tasks" t ON t."TaskId" = d."TaskId"
                    WHERE t."ArchivedDate" IS NULL AND t."State" {Open} AND COALESCE(t."DueDate", t."StartDate") IS NOT NULL),
            needed AS (SELECT id FROM later UNION SELECT d."BeforeId" FROM "TaskDependencies" d JOIN later l ON d."TaskId" = l.id)
            SELECT t."TaskId", t."Title", t."Kind", t."StartDate", t."DueDate", t."Version", {TaskAccess.SeesTask(actor, "t")} AS "IsSeen", t."Visibility" = '{TaskVisibility.Private}' AS "IsPrivate"
            FROM needed n JOIN "Tasks" t ON t."TaskId" = n.id
            WHERE t."TaskId" = ANY(@ids) OR (t."ArchivedDate" IS NULL AND t."State" {Open} AND COALESCE(t."DueDate", t."StartDate") IS NOT NULL)
            """, new { ids = wishes.Keys.ToArray() }).Where(node => node.IsSeen || !node.IsPrivate).ToDictionary(node => node.TaskId);
        var links = Links(connection, nodes.Keys);
        var plans = new Dictionary<int, PlannedTask>();
        foreach (var node in nodes.Values)
        {
            if (wishes.TryGetValue(node.TaskId, out var wish))
            {
                // One that loses its dates pushes nothing.
                if ((wish.DueDate ?? wish.StartDate) is not null)
                    plans[node.TaskId] = new(node.TaskId, wish.DueDate is null ? null : wish.StartDate, (wish.DueDate ?? wish.StartDate)!.Value, node.Kind == TaskKind.Milestone);
            }
            else
                plans[node.TaskId] = node.Plan;
        }
        var rights = TaskAccess.RightsTo(connection, actor, nodes.Keys);
        var stays = nodes.Keys.Where(id => !rights.TryGetValue(id, out var own) || !own.MayEdit).ToHashSet();
        IReadOnlyList<PlannedTask> follow = [];
        var tooEarly = new HashSet<int>();
        if (plans.Count > 0)
        {
            var schedule = ScheduleOf(connection, actor, plans.Values);
            follow = schedule.Follow(plans.Values, links, wishes.Keys.ToHashSet(), stays);
            tooEarly = [.. schedule.Broken(plans.Values.Select(plan => follow.FirstOrDefault(one => one.TaskId == plan.TaskId && !stays.Contains(one.TaskId)) ?? plan), links).Select(link => link.TaskId)];
        }
        if (follow.Count + wishes.Count > MostMoves)
            throw Refuse("TooMany", null, TimelineTexts.TooMany, MostMoves);
        return new()
        {
            Changes =
            [
                .. wishes.Values.OrderBy(wish => wish.TaskId).Select(wish => ChangeOf(nodes[wish.TaskId], wish.StartDate, wish.DueDate, true)),
                .. follow.Where(plan => nodes[plan.TaskId].IsSeen).Select(plan => nodes[plan.TaskId] is { DueDate: null } node ? ChangeOf(node, plan.Due, null, false) : ChangeOf(nodes[plan.TaskId], plan.Start, plan.Due, false)),
            ],
            Hidden = follow.Count(plan => !nodes[plan.TaskId].IsSeen),
        };

        PlannedChange ChangeOf(Node node, DateOnly? start, DateOnly? due, bool isWished) => new()
        {
            TaskId = node.TaskId, Title = node.Title, Version = node.Version, OldStart = node.StartDate, OldDue = node.DueDate, StartDate = start, DueDate = due, IsWished = isWished, Stays = stays.Contains(node.TaskId),
            IsTooEarly = isWished && tooEarly.Contains(node.TaskId),
        };
    }

    /// <summary>Writes exactly the dates that somebody confirmed, all of them or none.</summary>
    public void Apply(IUnitOfWork uow, TaskActor actor, IReadOnlyList<NewDates>? moves)
    {
        // Always in the same order, so that two such changes at once cannot wait for each other.
        foreach (var move in Settle(moves).OrderBy(move => move.TaskId))
            desk.Update(uow, actor, move.TaskId, new TaskRow { StartDate = move.StartDate, DueDate = move.DueDate }, move.Version ?? throw new ValidationError("Required", nameof(move.Version), "Version is needed."));
    }

    public CriticalResponse Critical(IDbConnection connection, TaskActor actor, int projectId)
    {
        MustSee(connection, actor, projectId);
        var all = connection.Query<Node>($"""
            SELECT t."TaskId", t."Kind", t."StartDate", t."DueDate", {TaskAccess.SeesTask(actor, "t")} AS "IsSeen" FROM "Tasks" t
            WHERE t."ProjectId" = @projectId AND t."ArchivedDate" IS NULL AND t."State" {Open} AND COALESCE(t."DueDate", t."StartDate") IS NOT NULL LIMIT {MostTasks + 1}
            """, new { projectId }).ToList();
        if (all.Count > MostTasks)
            throw Refuse("TooMany", null, TimelineTexts.TooLarge, MostTasks);
        var plans = all.Where(node => node.IsSeen).Select(node => node.Plan).ToList();
        return new()
        {
            IsPartial = plans.Count < all.Count,
            Tasks = plans.Count == 0 ? [] : [.. ScheduleOf(connection, actor, plans).Slack(plans, Links(connection, plans.Select(plan => plan.TaskId))).Select(one => new CriticalTask { TaskId = one.TaskId, SlackDays = one.Days })],
        };
    }

    private static List<PlannedLink> Links(IDbConnection connection, IEnumerable<int> ids) => [.. connection.Query<TimelineLink>("""
        SELECT "BeforeId", "TaskId", "Kind", "LagDays"::int AS "LagDays" FROM "TaskDependencies" WHERE "TaskId" = ANY(@ids) AND "BeforeId" = ANY(@ids)
        """, new { ids = ids.ToArray() }).Select(link => new PlannedLink(link.BeforeId, link.TaskId, link.Kind, link.LagDays))];

    private static Schedule ScheduleOf(IDbConnection connection, TaskActor actor, IReadOnlyCollection<PlannedTask> plans) =>
        new(WorkDayStore.Read(connection, actor.CompanyId), plans.Min(plan => plan.Start ?? plan.Due), plans.Max(plan => plan.Due));

    private List<NewDates> Settle(IReadOnlyList<NewDates>? moves)
    {
        if (moves is null || moves.Count == 0 || moves.DistinctBy(move => move.TaskId).Count() != moves.Count)
            throw Refuse("Required", "Moves", TimelineTexts.NothingToMove);
        if (moves.Count > MostMoves)
            throw Refuse("TooMany", "Moves", TimelineTexts.TooMany, MostMoves);
        if (moves.Any(move => move.StartDate > move.DueDate || (move.StartDate ?? move.DueDate)?.Year is < 1900 or > 2300 || move.DueDate?.Year > 2300))
            throw Refuse("WrongDates", nameof(NewDates.DueDate), TaskRuleTexts.WrongDates);
        return [.. moves];
    }

    private ValidationError Refuse(string code, string? field, LocalText text, params object[] parts) => new(code, field, string.Format(CultureInfo.CurrentCulture, text.ToString(texts), parts));
}
