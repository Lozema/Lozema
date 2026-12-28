namespace Lozema.Admin.Tasks;

/// <summary>
/// The start or the end of a task on a calendar: a day, "2026-12-22", which is the same for every reader, or an hour by the clocks of the
/// reader, "2026-12-22T10:30". A day never passes through a time zone, so none can move it.
/// </summary>
public readonly record struct LocalTime(DateOnly Day, TimeOnly? Time)
{
    private const string WithTime = "yyyy-MM-dd'T'HH:mm", OnlyDay = "yyyy-MM-dd";

    public static LocalTime? Read(string? text) =>
        DateOnly.TryParseExact(text, OnlyDay, CultureInfo.InvariantCulture, DateTimeStyles.None, out var day) ? new(day, null)
        : DateTime.TryParseExact(text, WithTime, CultureInfo.InvariantCulture, DateTimeStyles.None, out var moment) ? new(DateOnly.FromDateTime(moment), TimeOnly.FromDateTime(moment)) : null;

    /// <param name="time">As a task keeps it, HH:mm.</param>
    public static LocalTime? Of(DateOnly? day, string? time) => day is not DateOnly found ? null : new(found, time is null ? null : TimeOnly.ParseExact(time, "HH:mm", CultureInfo.InvariantCulture));

    public string? Clock => Time?.ToString("HH:mm", CultureInfo.InvariantCulture);

    public override string ToString() => Time is TimeOnly time ? Day.ToDateTime(time).ToString(WithTime, CultureInfo.InvariantCulture) : Day.ToString(OnlyDay, CultureInfo.InvariantCulture);

    /// <summary>The same moment by the clocks of another zone.</summary>
    public LocalTime In(TimeZoneInfo from, TimeZoneInfo to)
    {
        ArgumentNullException.ThrowIfNull(from);
        ArgumentNullException.ThrowIfNull(to);
        if (Time is not TimeOnly time || from.Equals(to))
            return this;
        // An hour that the clocks jump over, or that comes twice, is counted as in winter. The database does the same for "DueAt".
        var local = Day.ToDateTime(time);
        var there = TimeZoneInfo.ConvertTime(new DateTimeOffset(local, from.GetUtcOffset(local)), to).DateTime;
        return new(DateOnly.FromDateTime(there), TimeOnly.FromDateTime(there));
    }
}
