namespace Lozema.Admin.Tasks;

/// <summary>Days on which nobody works, from the first to the last.</summary>
public sealed class Holiday
{
    public int? HolidayId { get; set; }
    public string? ArabicName { get; set; }
    public string? EnglishName { get; set; }
    public DateOnly FirstDate { get; set; }
    public DateOnly LastDate { get; set; }
    /// <summary>On the same date of every later year.</summary>
    public bool EveryYear { get; set; }

    internal bool Holds(DateOnly day) => In(day, day).Any();

    /// <summary>Its days in each year, as far as they touch the period.</summary>
    internal IEnumerable<(DateOnly First, DateOnly Last)> In(DateOnly from, DateOnly to)
    {
        // It may go over the end of a year. A 29 February is the 28th in other years.
        for (var year = EveryYear ? Math.Max(from.Year - 1, FirstDate.Year) : FirstDate.Year; year <= (EveryYear ? to.Year : FirstDate.Year); year++)
        {
            var first = FirstDate.AddYears(year - FirstDate.Year);
            var last = first.AddDays(LastDate.DayNumber - FirstDate.DayNumber);
            if (first <= to && last >= from)
                yield return (first, last);
        }
    }
}

/// <summary>Which days a company works. It only counts days and knows no hours of the clock, so no time zone can move anything here.</summary>
public sealed class WorkWeek
{
    /// <summary>What holds until a company says something else. In Egypt and in Saudi Arabia Friday and Saturday are free.</summary>
    public static WorkWeek Usual { get; } = new([DayOfWeek.Sunday, DayOfWeek.Monday, DayOfWeek.Tuesday, DayOfWeek.Wednesday, DayOfWeek.Thursday], DayOfWeek.Sunday, 8 * 60, []);

    private readonly bool[] works = new bool[7];

    public WorkWeek(IEnumerable<DayOfWeek> workDays, DayOfWeek firstDay, int dayMinutes, IReadOnlyList<Holiday> holidays)
    {
        ArgumentNullException.ThrowIfNull(workDays);
        foreach (var day in workDays)
            works[(int)day] = true;
        if (!works.Contains(true))
            throw new ArgumentException("At least one day of the week is a work day.", nameof(workDays));
        (FirstDay, DayMinutes, Holidays) = (firstDay, dayMinutes, holidays);
    }

    /// <summary>With which day a week begins in calendars.</summary>
    public DayOfWeek FirstDay { get; }
    /// <summary>How long somebody works on one day, for estimates and workload.</summary>
    public int DayMinutes { get; }
    public IReadOnlyList<Holiday> Holidays { get; }
    public IEnumerable<DayOfWeek> WorkDays => Enum.GetValues<DayOfWeek>().Where(day => works[(int)day]);

    public Holiday? HolidayOn(DateOnly day) => Holidays.FirstOrDefault(holiday => holiday.Holds(day));

    public bool IsWorkDay(DateOnly day) => works[(int)day.DayOfWeek] && HolidayOn(day) is null;

    /// <summary>The day itself when it is a work day, or else the next one.</summary>
    public DateOnly OnOrAfter(DateOnly day) => Step(day, 1);

    public DateOnly OnOrBefore(DateOnly day) => Step(day, -1);

    /// <summary>Holidays that fill a year or more would never end the search.</summary>
    private DateOnly Step(DateOnly day, int by)
    {
        var found = day;
        for (var tries = 0; tries < 400; tries++, found = found.AddDays(by))
            if (IsWorkDay(found))
                return found;
        return day;
    }
}
