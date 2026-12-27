using System.Globalization;
using Serenity.Services;

namespace Shop;

public sealed record CalendarMark(string From, string To, string Text, string Kind);

public static class CompanyCalendar
{
    /// <summary>The page shows the days of one year. The rules stay here, because the server checks a chosen day with the same list.</summary>
    public static IReadOnlyList<CalendarMark> MarksOf(IEnumerable<(DateOnly From, DateOnly To, string Name)> holidays, int year)
    {
        ArgumentNullException.ThrowIfNull(holidays);
        return [.. holidays.Where(one => one.From.Year == year || one.To.Year == year)
            .Select(one => new CalendarMark(Iso(one.From), Iso(one.To), one.Name, "off"))];
    }

    /// <summary>The first day of the week of a day. The page says which day that is, and the server counts again.</summary>
    public static DateOnly WeekOf(DateOnly day, DayOfWeek first) => day.AddDays(-(((int)day.DayOfWeek - (int)first + 7) % 7));

    public static void MayPlan(DateOnly from, DateOnly to, DayOfWeek first)
    {
        if (WeekOf(from, first) != from || to != from.AddDays(6))
            throw new ValidationError("Week", null, "اختر أسبوعًا كاملًا." /* Choose a whole week. */);
    }

    private static string Iso(DateOnly day) => day.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
}
