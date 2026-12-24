using Lozema.Admin.Dashboard;

namespace Lozema.Admin.Tasks;

/// <summary>A part of a period: its days for the reader, and the two moments that hold them.</summary>
public sealed record ReportPart(DateOnly First, DateOnly Last, DateTime Start, DateTime End)
{
    public string Key => First.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
}

/// <summary>
/// From one day to another, both included, as the reader has them. Up to 31 days are shown by day, up to half a year in weeks that begin
/// with the first day, and longer periods by month.
/// </summary>
public sealed class ReportPeriod
{
    private const int UsualDays = 30, LongestDays = 1100, ByDay = 31, ByWeek = 183;

    public DateOnly From { get; }
    public DateOnly To { get; }
    public DateTime Start { get; }
    public DateTime End { get; }
    public IReadOnlyList<ReportPart> Parts { get; }

    /// <param name="from">Such as 2026-12-01. Without both days it is the last 30 days.</param>
    public ReportPeriod(string? from, string? to, TimeZoneInfo zone, DateTimeOffset now)
    {
        To = Day(to) ?? DateOnly.FromDateTime(TimeZoneInfo.ConvertTime(now, zone).DateTime);
        From = Day(from) ?? To.AddDays(1 - UsualDays);
        var days = To.DayNumber - From.DayNumber + 1;
        if (days is < 1 or > LongestDays)
            throw Wrong();
        (Start, End) = (FigurePeriod.StartOf(From, zone), FigurePeriod.StartOf(To.AddDays(1), zone));
        var parts = new List<ReportPart>();
        for (var first = From; first <= To;)
        {
            var next = days <= ByDay ? first.AddDays(1) : days <= ByWeek ? first.AddDays(7) : new DateOnly(first.Year, first.Month, 1).AddMonths(1);
            var last = next.AddDays(-1) < To ? next.AddDays(-1) : To;
            parts.Add(new(first, last, FigurePeriod.StartOf(first, zone), FigurePeriod.StartOf(last.AddDays(1), zone)));
            first = next;
        }
        Parts = parts;
    }

    public ReportPart Part(string? key) => Parts.FirstOrDefault(part => part.Key == key) ?? throw Wrong();

    private static DateOnly? Day(string? text) => string.IsNullOrEmpty(text) ? null
        : DateOnly.TryParseExact(text, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var day) && day.Year is > 1999 and < 2200 ? day : throw Wrong();

    private static ValidationError Wrong() => new("InvalidPeriod", "From", $"From and To are days such as 2026-12-01, in their order, and at most {LongestDays} days.");
}
