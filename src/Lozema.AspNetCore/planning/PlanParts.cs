namespace Lozema.AspNetCore.Planning;

/// <summary>Which ends of two tasks a link holds together, the one that comes first in front.</summary>
public enum PlanLinkKind { EndToStart, StartToStart, EndToEnd, StartToEnd }

/// <summary>A task waits for another one.</summary>
/// <param name="Id">The task that this one waits for.</param>
/// <param name="Kind">Which ends the link holds together.</param>
/// <param name="Days">Days that must pass between the two ends. Less than 0 lets them overlap by so many.</param>
public sealed record PlanLink(string Id, PlanLinkKind Kind = PlanLinkKind.EndToStart, int Days = 0);

/// <summary>Days on which nobody works.</summary>
/// <param name="Weekdays">The same days in every week.</param>
/// <param name="Days">Single days, such as holidays.</param>
public sealed record PlanDaysOff(IReadOnlyCollection<DayOfWeek> Weekdays, IReadOnlyCollection<DateOnly> Days)
{
    /// <summary>People work on every day.</summary>
    public static PlanDaysOff None { get; } = new([], []);

    /// <summary>The weekend of most Arab countries, without holidays.</summary>
    public static PlanDaysOff FridayAndSaturday { get; } = new([DayOfWeek.Friday, DayOfWeek.Saturday], []);
}

/// <summary>A task with its days, both included.</summary>
/// <param name="Id">Its name in the plan.</param>
/// <param name="Start">The first day.</param>
/// <param name="End">The last day.</param>
public sealed record PlanTask(string Id, DateOnly Start, DateOnly End)
{
    /// <summary>The task that this one belongs to. A task with others below it takes its dates from them.</summary>
    public string? Parent { get; init; }

    /// <summary>What this task waits for.</summary>
    public IReadOnlyList<PlanLink> After { get; init; } = [];

    /// <summary>A day to reach. It takes no day of its own, and its end is its day.</summary>
    public bool IsMilestone { get; init; }

    /// <summary>Days off for this task, in place of those of the plan.</summary>
    public PlanDaysOff? DaysOff { get; init; }

    /// <summary>It cannot be moved.</summary>
    public bool IsFixed { get; init; }

    /// <summary>From 0 to 100. What has begun stays where it is.</summary>
    public decimal Progress { get; init; }

    /// <summary>It must not start before this day.</summary>
    public DateOnly? NotBefore { get; init; }

    /// <summary>It must end on this day at the latest. Nothing is moved for it: a plan that misses it says so.</summary>
    public DateOnly? NotAfter { get; init; }
}

/// <summary>New dates for a task.</summary>
/// <param name="Id">The task.</param>
/// <param name="Start">The new first day.</param>
/// <param name="End">The new last day.</param>
/// <param name="OldStart">The first day before.</param>
/// <param name="OldEnd">The last day before.</param>
/// <param name="Because">The task that pushes this one. Null when its own first day does.</param>
public sealed record PlanChange(string Id, DateOnly Start, DateOnly End, DateOnly OldStart, DateOnly OldEnd, string? Because);

/// <summary>What the new dates cannot solve.</summary>
public enum PlanProblemKind
{
    /// <summary>It ends after its last day.</summary>
    TooLate,

    /// <summary>It is fixed or has begun, although it would have to start later.</summary>
    CannotMove,
}

/// <summary>A task whose links or limits do not hold.</summary>
/// <param name="Id">The task.</param>
/// <param name="Kind">What is wrong.</param>
/// <param name="Day">The last day that was missed, or the first day on which it could start.</param>
public sealed record PlanProblem(string Id, PlanProblemKind Kind, DateOnly Day);

/// <summary>New dates for a plan. Nothing has been changed: show them to a person before they are saved.</summary>
/// <param name="Circle">Tasks that wait for each other, in the order of waiting. There are no new dates then.</param>
/// <param name="Changes">The tasks that move.</param>
/// <param name="Problems">What the new dates cannot solve.</param>
/// <param name="Chain">The tasks that set the last day of the plan, from the first to the last. Who wants to finish sooner shortens one of these.</param>
public sealed record DatePlan(IReadOnlyList<string> Circle, IReadOnlyList<PlanChange> Changes, IReadOnlyList<PlanProblem> Problems, IReadOnlyList<string> Chain);
