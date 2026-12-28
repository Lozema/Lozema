namespace Lozema.Admin.Tasks;

public sealed class DayOff
{
    public required DateOnly First { get; init; }
    public required DateOnly Last { get; init; }
    public required string Name { get; init; }
}

/// <summary>What a calendar or a timeline needs to draw the days on which nobody works.</summary>
public sealed class DaysOff
{
    /// <summary>With which day a week begins, 0 is Sunday.</summary>
    public required int FirstDay { get; init; }
    public required IReadOnlyList<int> WorkDays { get; init; }
    /// <summary>The holidays that touch the period, each with its days in that year.</summary>
    public required IReadOnlyList<DayOff> Holidays { get; init; }

    public static DaysOff Of(WorkWeek week, DateOnly from, DateOnly to)
    {
        ArgumentNullException.ThrowIfNull(week);
        var isEnglish = CultureInfo.CurrentUICulture.TwoLetterISOLanguageName == "en";
        return new()
        {
            FirstDay = (int)week.FirstDay, WorkDays = [.. week.WorkDays.Select(day => (int)day)],
            Holidays = [.. week.Holidays.SelectMany(one => one.In(from, to).Select(days => new DayOff { First = days.First, Last = days.Last, Name = (isEnglish ? one.EnglishName ?? one.ArabicName : one.ArabicName) ?? "" })).OrderBy(one => one.First)],
        };
    }
}
