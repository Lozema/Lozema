using Lozema.Admin.Approvals;
using static Lozema.Admin.Tasks.TaskReportTexts;

namespace Lozema.Admin.Tasks;

/// <summary>
/// TM-17.2. The reports that need nothing but tasks and their history. None of them puts people in an order of rank: only the workload is
/// divided by person, by name, and it counts open work, not finished work.
/// </summary>
internal static class StandardReports
{
    private const string Done = $"""T0."State" = '{TaskState.Done}'""";
    private const string IsOpen = $"""T0."State" NOT IN ('{TaskState.Done}', '{TaskState.Cancelled}')""";
    private const string Kept = """T0."ArchivedDate" IS NULL""";
    private const string NotCancelled = $"""T0."State" <> '{TaskState.Cancelled}'""";
    private static readonly string[] OverTime = [TaskReport.ByTime, TaskGrouping.Project, TaskGrouping.Team, TaskGrouping.Priority], OverWork = [TaskGrouping.Project, TaskGrouping.Team, TaskGrouping.Priority, TaskGrouping.Status];

    private const string Entered = """COALESCE(e."Data"->>'ToState', e."Data"->>'To')""";
    private const string Changes = $"""e."Kind" IN ('{TaskEventKinds.Created}', '{TaskEventKinds.Status}')""";

    /// <summary>What a task meant, from when to when. T0 is the task.</summary>
    internal const string Spans = $"""
        (SELECT e."TaskId", e."Time" AS "From", COALESCE(lead(e."Time") OVER (ORDER BY e."EventId"), 'infinity') AS "To", {Entered} AS "State"
         FROM "TaskEvents" e WHERE e."TaskId" = T0."TaskId" AND {Changes})
        """;

    public static IReadOnlyList<TaskReport> All { get; } =
    [
        new("completion", Completion, CompletionFormula, OverTime, on => new($"""T0."InsertDate" >= {on.Start} AND T0."InsertDate" < {on.End} AND {NotCancelled}""",
        [
            ReportMeasure.Count("created", Created), ReportMeasure.Count("done", Completed, Done), ReportMeasure.Share("rate", CompletionRate, Done),
        ]) { Moment = """T0."InsertDate" """ }),

        new("ontime", OnTime, OnTimeFormula, OverTime, on =>
        {
            const string due = """T0."DueDate" IS NOT NULL""";
            var kept = $"""CASE WHEN T0."DueAt" IS NULL THEN {on.DayOf("""T0."CompletedDate" """)} <= T0."DueDate" ELSE T0."CompletedDate" <= T0."DueAt" END""";
            return Finished(on, ReportMeasure.Count("done", Completed), ReportMeasure.Count("due", WithDueDay, due), ReportMeasure.Count("kept", InTime, $"{due} AND {kept}"),
                ReportMeasure.Count("late", Late, $"{due} AND NOT ({kept})"), ReportMeasure.Share("rate", InTimeRate, kept, due));
        }),

        new("overdue", Overdue, OverdueFormula, OverWork, on =>
        {
            var days = $"""({on.Today} - T0."DueDate")""";
            return new($"{Kept} AND {on.Overdue}", [ReportMeasure.Count("late", OverdueTasks), ReportMeasure.Average("average", AverageDaysLate, ReportUnits.Days, days), ReportMeasure.Most("most", MostDaysLate, ReportUnits.Days, days)]);
        }) { OverPeriod = false },

        new("duration", Duration, DurationFormula, OverTime, on =>
            Lasting(on, $"""COALESCE(T0."StartDate"::timestamp AT TIME ZONE '{on.Zone.Id}', T0."InsertDate")""", null)),
        new("cycle", Cycle, CycleFormula, OverTime, on =>
            // The first time only: a task that was opened again was still being worked on.
            Lasting(on, $"""(SELECT min(e."Time") FROM "TaskEvents" e WHERE e."TaskId" = T0."TaskId" AND {Changes} AND {Entered} = '{TaskState.Active}')""",
                $"""T0."TaskId" IN (SELECT e."TaskId" FROM "TaskEvents" e WHERE {Changes} AND {Entered} = '{TaskState.Active}')""")),
        new("lead", Lead, LeadFormula, OverTime, on => Lasting(on, """T0."InsertDate" """, null)),

        new("time", RecordedTime, RecordedTimeFormula, OverWork, on =>
        {
            var days = $"""e."Day" BETWEEN {ReportFrame.Day(on.Period.From)} AND {ReportFrame.Day(on.Period.To)}""";
            var billable = Hours($"""{days} AND e."IsBillable" """);
            var approved = Hours($"""{days} AND e."State" = '{TimeState.Approved}'""");
            return new($"""T0."TaskId" IN (SELECT e."TaskId" FROM "TimeEntries" e WHERE {days})""",
            [
                ReportMeasure.Count("tasks", TasksWithTime), ReportMeasure.Total("recorded", Recorded, ReportUnits.Minutes, Hours(days)),
                ReportMeasure.Total("billable", Billable, ReportUnits.Minutes, billable, $"{billable} > 0"), ReportMeasure.Total("approved", Approved, ReportUnits.Minutes, approved, $"{approved} > 0"),
            ]);
        }),
        new("estimates", Estimates, EstimatesFormula, OverTime, on =>
        {
            // Of a task without an estimate, or without hours, nothing can be said about how good the estimate was.
            var recorded = Hours("true");
            var both = $"""T0."EstimatedMinutes" > 0 AND {recorded} > 0""";
            return Finished(on, ReportMeasure.Count("done", Completed), ReportMeasure.Count("known", WithBoth, both), ReportMeasure.Count("over", OverEstimate, $"""{both} AND {recorded} > T0."EstimatedMinutes" """),
                ReportMeasure.Total("estimate", Estimated, ReportUnits.Minutes, """T0."EstimatedMinutes" """, both), ReportMeasure.Total("recorded", Recorded, ReportUnits.Minutes, recorded, both),
                new("share", RecordedShare, ReportUnits.Percent, both, $"""100.0 * sum({recorded}) FILTER (WHERE {both}) / NULLIF(sum(T0."EstimatedMinutes") FILTER (WHERE {both}), 0)"""));
        }),

        new("workload", Workload, WorkloadFormula, [TaskGrouping.Assignee, TaskGrouping.Team, TaskGrouping.Project], on => new($"{Kept} AND {IsOpen}",
        [
            ReportMeasure.Count("open", OpenTasks), ReportMeasure.Count("late", OverdueTasks, on.Overdue),
            ReportMeasure.Total("estimate", Estimated, ReportUnits.Minutes, """T0."EstimatedMinutes" """, """T0."EstimatedMinutes" IS NOT NULL"""), ReportMeasure.Count("unknown", WithoutEstimate, """T0."EstimatedMinutes" IS NULL"""),
        ])) { OverPeriod = false },

        new("projects", PerProject, PerProjectFormula, [TaskGrouping.Project], Standing) { OverPeriod = false },
        new("teams", PerTeam, PerTeamFormula, [TaskGrouping.Team], Standing) { OverPeriod = false },

        new("blocked", BlockedTime, BlockedTimeFormula, OverWork, on =>
        {
            var until = $"LEAST({on.End}, {on.AtNow})";
            var hours = $"""
                (SELECT COALESCE(sum(GREATEST(0, extract(epoch FROM LEAST(s."To", {until}, T0."ArchivedDate") - GREATEST(s."From", {on.Start})))), 0) / 3600 FROM {Spans} s WHERE s."State" = '{TaskState.Blocked}')
                """;
            return new($"""T0."TaskId" IN (SELECT e."TaskId" FROM "TaskEvents" e WHERE {Changes} AND {Entered} = '{TaskState.Blocked}' AND e."Time" < {until}) AND {hours} > 0""",
            [
                ReportMeasure.Count("tasks", BlockedTasks), ReportMeasure.Count("still", StillBlocked, $"""{Kept} AND T0."State" = '{TaskState.Blocked}'"""),
                ReportMeasure.Total("total", BlockedTotal, ReportUnits.Hours, hours), ReportMeasure.Average("average", BlockedAverage, ReportUnits.Hours, hours),
            ]);
        }),

        new("reopened", Reopened, ReopenedFormula, [TaskGrouping.Project, TaskGrouping.Team, TaskGrouping.Priority], on =>
        {
            var again = $"""
                "TaskEvents" e WHERE e."Kind" = '{TaskEventKinds.Status}' AND e."Time" >= {on.Start} AND e."Time" < {on.End}
                AND e."Data"->>'FromState' IN ('{TaskState.Done}', '{TaskState.Cancelled}') AND e."Data"->>'ToState' NOT IN ('{TaskState.Done}', '{TaskState.Cancelled}')
                """;
            return new($"""T0."TaskId" IN (SELECT e."TaskId" FROM {again})""",
            [
                ReportMeasure.Count("tasks", ReopenedTasks), ReportMeasure.Count("open", StillOpen, IsOpen),
                ReportMeasure.Total("times", TimesReopened, ReportUnits.Count, $"""(SELECT count(*) FROM {again} AND e."TaskId" = T0."TaskId")"""),
            ]);
        }),

        new("approval", ApprovalTime, ApprovalTimeFormula, [TaskGrouping.Project, TaskGrouping.Team, TaskGrouping.Priority], on =>
        {
            // A question that was taken back got no answer, so it says nothing about how long one takes.
            var answered = $"""
                "Approvals" a WHERE a."Subject" = '{TaskSubject.Named}' AND a."State" IN ('{ApprovalState.Approved}', '{ApprovalState.Rejected}', '{ApprovalState.Changes}')
                AND a."EndedDate" >= {on.Start} AND a."EndedDate" < {on.End}
                """;
            string OfTask(string what) => $"""(SELECT {what} FROM {answered} AND a."SubjectId" = T0."TaskId")""";
            const string hours = """extract(epoch FROM a."EndedDate" - a."InsertDate") / 3600""";
            return new($"""T0."TaskId" IN (SELECT a."SubjectId" FROM {answered})""",
            [
                ReportMeasure.Count("tasks", AnsweredTasks), ReportMeasure.Total("times", Answers, ReportUnits.Count, OfTask("count(*)")),
                ReportMeasure.Count("back", SentBack, $"""EXISTS (SELECT 1 FROM {answered} AND a."SubjectId" = T0."TaskId" AND a."State" <> '{ApprovalState.Approved}')"""),
                // Of the answers, not of the tasks: a task that was asked about twice counts twice.
                new("average", AverageTime, ReportUnits.Hours, "true", $"sum({OfTask($"sum({hours})")}) / NULLIF(sum({OfTask("count(*)")}), 0)"),
                ReportMeasure.Most("most", LongestAnswer, ReportUnits.Hours, OfTask($"max({hours})")),
            ]);
        }),

        new("progress", ProjectProgress, ProjectProgressFormula, [TaskGrouping.Project], on => new($"""
            {Kept} AND {NotCancelled} AND T0."ProjectId" IN (SELECT q."ProjectId" FROM "Projects" q WHERE q."ArchivedDate" IS NULL AND {TaskAccess.SeesProject(on.Actor, "q")})
            """,
        [
            ReportMeasure.Count("all", AllTasks), ReportMeasure.Count("done", Completed, Done), ReportMeasure.Share("rate", DoneShare, Done),
            // What the manager wrote stands beside it and never in its place.
            new("written", WrittenProgress, ReportUnits.Percent, "true", $"""max((SELECT q."Progress" FROM "Projects" q WHERE q."ProjectId" = T0."ProjectId" AND q."ProgressBy" = '{ProgressBy.Manual}'))""") { HasTotal = false },
            ReportMeasure.Count("late", OverdueTasks, on.Overdue),
        ])) { OverPeriod = false },

        new("burndown", Burndown, BurndownFormula, [TaskReport.ByTime], _ => new("true",
        [
            ReportMeasure.Count("left", LeftTasks, Unfinished),
            ReportMeasure.Total("estimate", LeftEstimate, ReportUnits.Minutes, """T0."EstimatedMinutes" """, $"""{Unfinished} AND T0."EstimatedMinutes" IS NOT NULL"""),
        ])) { OfEnds = true },
        new("burnup", Burnup, BurnupFormula, [TaskReport.ByTime], _ => new("true",
        [
            ReportMeasure.Count("scope", Scope, $"""S."State" = '{TaskState.Done}' OR ({Unfinished})"""), ReportMeasure.Count("done", Completed, $"""S."State" = '{TaskState.Done}'"""),
        ])) { OfEnds = true },
    ];

    /// <summary>Open at the end of the part. In the archive nobody works on it any more.</summary>
    private const string Unfinished = $"""S."State" NOT IN ('{TaskState.Done}', '{TaskState.Cancelled}') AND (T0."ArchivedDate" IS NULL OR T0."ArchivedDate" >= P."End")""";

    private static ReportPlan Finished(ReportFrame on, params IReadOnlyList<ReportMeasure> measures) =>
        new($"""{Done} AND T0."CompletedDate" >= {on.Start} AND T0."CompletedDate" < {on.End}""", measures) { Moment = """T0."CompletedDate" """ };

    /// <summary>The minutes that everybody recorded on a task. Whose they are is told by no report.</summary>
    private static string Hours(string which) => $"""(SELECT COALESCE(sum(e."Minutes"), 0) FROM "TimeEntries" e WHERE e."TaskId" = T0."TaskId" AND {which})""";

    /// <param name="began">When the clock of a task began. After its end counts as no time at all.</param>
    /// <param name="has">For which tasks that is known, or null for all.</param>
    private static ReportPlan Lasting(ReportFrame on, string began, string? has)
    {
        var hours = $"""GREATEST(0, extract(epoch FROM T0."CompletedDate" - {began}) / 3600)""";
        List<ReportMeasure> measures = [ReportMeasure.Count("done", Completed)];
        if (has is not null)
            measures.Add(ReportMeasure.Count("known", WithBeginning, has));
        return Finished(on, [.. measures, ReportMeasure.Average("average", AverageTime, ReportUnits.Hours, hours, has ?? "true"), ReportMeasure.Median("median", MedianTime, ReportUnits.Hours, hours, has ?? "true")]);
    }

    private static ReportPlan Standing(ReportFrame on) => new($"{Kept} AND {NotCancelled}",
        [ReportMeasure.Count("all", AllTasks), ReportMeasure.Count("open", OpenTasks, IsOpen), ReportMeasure.Count("late", OverdueTasks, on.Overdue), ReportMeasure.Count("done", Completed, Done)]);
}
