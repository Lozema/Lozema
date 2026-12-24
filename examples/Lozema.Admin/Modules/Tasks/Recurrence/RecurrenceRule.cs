namespace Lozema.Admin.Tasks;

[EnumKey("Tasks.RecurrenceUnit")]
public abstract class RecurrenceUnit : StringEnum
{
    [DescriptionText("يوم")]
    public const string Day = "day";
    [DescriptionText("أسبوع")]
    public const string Week = "week";
    [DescriptionText("شهر")]
    public const string Month = "month";
    [DescriptionText("سنة")]
    public const string Year = "year";
}

/// <summary>Which day of the month, for a rule by month.</summary>
[EnumKey("Tasks.RecurrenceInMonth")]
public abstract class RecurrenceInMonth : StringEnum
{
    /// <summary>The day of the month in <see cref="RecurrenceRule.MonthDay"/>. In a shorter month its last day.</summary>
    [DescriptionText("يوم محدد من الشهر")]
    public const string Date = "date";
    /// <summary>Such as the second Tuesday, or the last one.</summary>
    [DescriptionText("يوم من أيام الأسبوع في الشهر")]
    public const string Weekday = "weekday";
    [DescriptionText("أول يوم عمل في الشهر")]
    public const string FirstWorkDay = "firstWork";
    [DescriptionText("آخر يوم عمل في الشهر")]
    public const string LastWorkDay = "lastWork";
}

[EnumKey("Tasks.RecurrenceDayOff")]
public abstract class RecurrenceDayOff : StringEnum
{
    [DescriptionText("يبقى في يومه")]
    public const string Keep = "keep";
    [DescriptionText("ينتقل إلى يوم العمل السابق")]
    public const string Before = "before";
    [DescriptionText("ينتقل إلى يوم العمل التالي")]
    public const string After = "after";
}

/// <summary>
/// TM-11.3. When a task comes again. It counts days and never hours, so no change of the clock can move or repeat one. Stored as JSON,
/// so a field never changes its name.
/// </summary>
public sealed record RecurrenceRule
{
    public const int MostEvery = 366, MostTimes = 10_000;
    /// <summary>Where a rule without an end stops all the same, about a hundred years from its beginning.</summary>
    private const int MostSteps = 5200;

    /// <summary>One of <see cref="RecurrenceUnit"/>.</summary>
    public string Unit { get; init; } = RecurrenceUnit.Week;
    /// <summary>Every so many units.</summary>
    public int Every { get; init; } = 1;
    /// <summary>For weeks: on these days, 0 is Sunday. Empty means the day of <see cref="From"/>.</summary>
    public IReadOnlyList<int> Weekdays { get; init; } = [];
    /// <summary>With which day a week begins, which decides what "every second week" means. Kept, so that a new setting of the company moves nothing.</summary>
    public int WeekStart { get; init; }
    /// <summary>For months, one of <see cref="RecurrenceInMonth"/>.</summary>
    public string InMonth { get; init; } = RecurrenceInMonth.Date;
    /// <summary>1 to 31. Null means the day of <see cref="From"/>.</summary>
    public int? MonthDay { get; init; }
    /// <summary>For <see cref="RecurrenceInMonth.Weekday"/>: the first to the fourth, or -1 for the last one, of <see cref="Weekday"/>.</summary>
    public int Nth { get; init; } = 1;
    public int Weekday { get; init; }
    /// <summary>One of <see cref="RecurrenceDayOff"/>.</summary>
    public string OnDayOff { get; init; } = RecurrenceDayOff.Keep;
    /// <summary>The next one is counted from the day on which the last one was completed.</summary>
    public bool AfterCompletion { get; init; }
    /// <summary>The first day.</summary>
    public DateOnly From { get; init; }
    /// <summary>The last day on which one may come. Null for no end.</summary>
    public DateOnly? Until { get; init; }
    /// <summary>How many there are in all. Those that were skipped count.</summary>
    public int? Times { get; init; }

    public bool IsValid() =>
        StringEnum.GetValues<RecurrenceUnit>().Contains(Unit) && StringEnum.GetValues<RecurrenceInMonth>().Contains(InMonth) && StringEnum.GetValues<RecurrenceDayOff>().Contains(OnDayOff)
        && Every is >= 1 and <= MostEvery && Weekdays is { Count: <= 7 } && Weekdays.All(day => day is >= 0 and <= 6) && WeekStart is >= 0 and <= 6 && MonthDay is null or (>= 1 and <= 31)
        && Nth is -1 or (>= 1 and <= 4) && Weekday is >= 0 and <= 6 && From.Year is >= 1900 and <= 2200 && !(Until?.Year > 2300) && !(Until < From) && Times is null or (>= 1 and <= MostTimes);

    /// <summary>
    /// The occurrences after the first one, which is on <see cref="From"/>. "Day" is the name of an occurrence and stays the same for ever;
    /// "Due" is the day of its task, which follows the work days. Two that fall on the same day are one. Nothing for a rule after completion.
    /// </summary>
    /// <param name="since">Days before it are left out.</param>
    public IEnumerable<(DateOnly Day, DateOnly Due)> Days(WorkWeek week, DateOnly since)
    {
        ArgumentNullException.ThrowIfNull(week);
        if (AfterCompletion)
            yield break;
        // No holiday is long enough to move a day over this border.
        var border = since.AddDays(-100);
        var last = From;
        foreach (var day in All())
        {
            if (day > Until)
                yield break;
            if (day < border)
                continue;
            var due = DueOn(day, week);
            if (due <= last)
                continue;
            last = due;
            if (due >= since)
                yield return (day, due);
        }
    }

    /// <summary>For a rule after completion: the next day. The end and the number of times are asked by the caller, who knows how many there were.</summary>
    public DateOnly After(DateOnly completed) => Unit switch
    {
        RecurrenceUnit.Day => completed.AddDays(Every),
        RecurrenceUnit.Week => completed.AddDays(7 * Every),
        RecurrenceUnit.Month => completed.AddMonths(Every),
        _ => completed.AddYears(Every),
    };

    /// <summary>The day on which the task of an occurrence is due.</summary>
    public DateOnly DueOn(DateOnly day, WorkWeek week)
    {
        ArgumentNullException.ThrowIfNull(week);
        if (!AfterCompletion && Unit == RecurrenceUnit.Month && InMonth is RecurrenceInMonth.FirstWorkDay or RecurrenceInMonth.LastWorkDay)
            return InMonth == RecurrenceInMonth.FirstWorkDay ? week.OnOrAfter(new(day.Year, day.Month, 1)) : week.OnOrBefore(new(day.Year, day.Month, DateTime.DaysInMonth(day.Year, day.Month)));
        return OnDayOff switch
        {
            RecurrenceDayOff.Before => week.OnOrBefore(day),
            RecurrenceDayOff.After => week.OnOrAfter(day),
            _ => day,
        };
    }

    private IEnumerable<DateOnly> All() => Unit switch
    {
        RecurrenceUnit.Day => Enumerable.Range(0, MostSteps * 20).Select(step => From.AddDays(step * Every)),
        RecurrenceUnit.Week => Weeks(),
        RecurrenceUnit.Month => Months(),
        // A 29 February is the 28th in a year without one, and the 29th again when there is one.
        _ => Enumerable.Range(0, MostSteps).Select(step => From.AddYears(step * Every)),
    };

    private IEnumerable<DateOnly> Weeks()
    {
        var days = (Weekdays.Count == 0 ? [(int)From.DayOfWeek] : Weekdays.Distinct()).Select(day => (day - WeekStart + 7) % 7).Order().ToList();
        var start = From.AddDays(-(((int)From.DayOfWeek - WeekStart + 7) % 7));
        for (var step = 0; step < MostSteps; step++)
            foreach (var day in days)
                yield return start.AddDays((7 * Every * step) + day);
    }

    private IEnumerable<DateOnly> Months()
    {
        var month = new DateOnly(From.Year, From.Month, 1);
        for (var step = 0; step < MostSteps; step++)
        {
            var first = month.AddMonths(step * Every);
            var length = DateTime.DaysInMonth(first.Year, first.Month);
            var found = InMonth switch
            {
                RecurrenceInMonth.Weekday => first.AddDays(NthDay(first, length) - 1),
                // The name of the occurrence does not change when a holiday is added. The work day is found when the task is made.
                RecurrenceInMonth.FirstWorkDay => first,
                RecurrenceInMonth.LastWorkDay => first.AddDays(length - 1),
                _ => first.AddDays(Math.Min(MonthDay ?? From.Day, length) - 1),
            };
            yield return found;
        }
    }

    private int NthDay(DateOnly first, int length)
    {
        var day = 1 + ((Weekday - (int)first.DayOfWeek + 7) % 7);
        return Nth > 0 ? day + (7 * (Nth - 1)) : day + (7 * ((length - day) / 7));
    }
}
