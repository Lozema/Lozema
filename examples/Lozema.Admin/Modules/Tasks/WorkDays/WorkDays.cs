using System.Data;
using Lozema.Admin.Audit;
using Lozema.Admin.Settings;
using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Tasks;

[NestedLocalTexts(Prefix = "Site.TaskRules.WorkDays.")]
public static class WorkDayTexts
{
    public static readonly LocalText NeedsDays = "اختر يوم عمل واحدًا على الأقل.";
    public static readonly LocalText WrongDay = "يوم غير معروف.";
    public static readonly LocalText WrongMinutes = "ساعات العمل في اليوم بين دقيقة واحدة و24 ساعة.";
    public static readonly LocalText WrongHoliday = "تنتهي الإجازة في يوم بدايتها أو بعده، وبحد أقصى {0} يومًا.";
    public static readonly LocalText TooManyHolidays = "{0} إجازة بحد أقصى.";
    public static readonly LocalText Changed = "غيّر شخص آخر أيام العمل. أعد التحميل ثم حاول ثانية.";
}

/// <summary>The work days as pages read and write them. Days are numbers, 0 is Sunday.</summary>
public sealed class WorkDaysAnswer : ServiceResponse
{
    public required IReadOnlyList<int> WorkDays { get; init; }
    public required int FirstDay { get; init; }
    public required int DayMinutes { get; init; }
    public required IReadOnlyList<Holiday> Holidays { get; init; }
    /// <summary>0 as long as nobody has saved anything.</summary>
    public required int Version { get; init; }
    public required bool MayChange { get; init; }
}

public sealed class WorkDaysRequest : ServiceRequest
{
    public List<int>? WorkDays { get; set; }
    public int FirstDay { get; set; }
    public int DayMinutes { get; set; }
    /// <summary>The whole new list.</summary>
    public List<Holiday>? Holidays { get; set; }
    public int? Version { get; set; }
}

/// <summary>Reads and writes the work days of a company. Read each time, so a change holds everywhere at the next request.</summary>
public sealed class WorkDayStore(AuditLog log, ITextLocalizer texts, TimeProvider clock)
{
    public const int MostHolidays = 200, LongestHoliday = 60, LongestName = 100;

    private sealed class Stored
    {
        public short[] WorkDays { get; set; } = [];
        public short FirstDay { get; set; }
        public int DayMinutes { get; set; }
        public int Version { get; set; }
    }

    public static WorkWeek Read(IDbConnection connection, int companyId) => ReadStored(connection, companyId).Week;

    internal static (WorkWeek Week, int Version) ReadStored(IDbConnection connection, int companyId)
    {
        var week = connection.Query<Stored>("""SELECT "WorkDays", "FirstDay", "DayMinutes", "Version" FROM "WorkWeeks" WHERE "CompanyId" = @companyId""", new { companyId }).FirstOrDefault();
        var holidays = connection.Query<Holiday>("""
            SELECT "HolidayId", "ArabicName", "EnglishName", "FirstDate", "LastDate", "EveryYear" FROM "Holidays" WHERE "CompanyId" = @companyId ORDER BY "FirstDate", "HolidayId"
            """, new { companyId }).ToList();
        var usual = WorkWeek.Usual;
        return week is null ? (new(usual.WorkDays, usual.FirstDay, usual.DayMinutes, holidays), 0)
            : (new(week.WorkDays.Select(day => (DayOfWeek)day), (DayOfWeek)week.FirstDay, week.DayMinutes, holidays), week.Version);
    }

    public void Save(IUnitOfWork uow, TaskActor actor, WorkDaysRequest wish)
    {
        ArgumentNullException.ThrowIfNull(uow);
        ArgumentNullException.ThrowIfNull(actor);
        ArgumentNullException.ThrowIfNull(wish);
        var connection = uow.Connection;
        if (!actor.Has(TaskPermissions.Settings))
            throw Refuse("AccessDenied", null, TaskRuleTexts.NoRight);
        var days = (wish.WorkDays ?? []).Distinct().Order().ToList();
        if (days.Count == 0)
            throw Refuse("NeedsDays", nameof(wish.WorkDays), WorkDayTexts.NeedsDays);
        if (days.Exists(day => day is < 0 or > 6) || wish.FirstDay is < 0 or > 6)
            throw Refuse("WrongValue", nameof(wish.WorkDays), WorkDayTexts.WrongDay);
        if (wish.DayMinutes is < 1 or > 24 * 60)
            throw Refuse("WrongValue", nameof(wish.DayMinutes), WorkDayTexts.WrongMinutes);
        var holidays = wish.Holidays ?? [];
        if (holidays.Count > MostHolidays)
            throw Refuse("TooMany", nameof(wish.Holidays), WorkDayTexts.TooManyHolidays, MostHolidays);
        foreach (var one in holidays)
        {
            (one.ArabicName, one.EnglishName) = (one.ArabicName.TrimToNull(), one.EnglishName.TrimToNull());
            if (one.ArabicName is null || one.ArabicName.Length > LongestName || one.EnglishName?.Length > LongestName)
                throw Refuse("NameNeeded", nameof(wish.Holidays), TaskRuleTexts.NameNeeded, LongestName);
            if (one.LastDate < one.FirstDate || one.LastDate.DayNumber - one.FirstDate.DayNumber > LongestHoliday)
                throw Refuse("WrongDates", nameof(wish.Holidays), WorkDayTexts.WrongHoliday, LongestHoliday + 1);
        }

        // Of two people who save for the first time at once there is no row yet to wait for.
        connection.Execute("""SELECT pg_advisory_xact_lock(hashtext('Tasks.WorkDays'), @CompanyId)""", new { actor.CompanyId });
        var (before, version) = ReadStored(connection, actor.CompanyId);
        if (wish.Version != version)
            throw Refuse("ConcurrencyConflict", null, WorkDayTexts.Changed);
        connection.Execute("""
            INSERT INTO "WorkWeeks" ("CompanyId", "WorkDays", "FirstDay", "DayMinutes", "UpdateDate", "UpdateUserId") VALUES (@CompanyId, @days, @FirstDay, @DayMinutes, @now, @UserId)
            ON CONFLICT ("CompanyId") DO UPDATE SET "WorkDays" = excluded."WorkDays", "FirstDay" = excluded."FirstDay", "DayMinutes" = excluded."DayMinutes", "UpdateDate" = excluded."UpdateDate", "UpdateUserId" = excluded."UpdateUserId"
            """, new { actor.CompanyId, days = days.Select(day => (short)day).ToArray(), FirstDay = (short)wish.FirstDay, wish.DayMinutes, now = clock.GetUtcNow(), actor.UserId });
        connection.Execute("""DELETE FROM "Holidays" WHERE "CompanyId" = @CompanyId""", new { actor.CompanyId });
        foreach (var one in holidays)
            connection.Execute("""
                INSERT INTO "Holidays" ("CompanyId", "ArabicName", "EnglishName", "FirstDate", "LastDate", "EveryYear") VALUES (@CompanyId, @ArabicName, @EnglishName, @FirstDate, @LastDate, @EveryYear)
                """, new { actor.CompanyId, one.ArabicName, one.EnglishName, one.FirstDate, one.LastDate, one.EveryYear });

        var after = Read(connection, actor.CompanyId);
        var changes = FieldChange.OfList(nameof(AuditFieldTexts.Holidays), before.Holidays.Select(Name).Distinct(), after.Holidays.Select(Name).Distinct()).ToList();
        Compare(nameof(AuditFieldTexts.WorkDays), Numbers(before), Numbers(after));
        Compare(nameof(AuditFieldTexts.FirstWeekDay), $"{(int)before.FirstDay}", $"{(int)after.FirstDay}");
        Compare(nameof(AuditFieldTexts.DayMinutes), $"{before.DayMinutes}", $"{after.DayMinutes}");
        log.Write(connection, AuditActions.Update, CompanyRow.Fields.RowIdentifier, actor.CompanyId, connection.Query<string>("""SELECT "ArabicName" FROM "Companies" WHERE "CompanyId" = @CompanyId""", new { actor.CompanyId }).Single(), changes);

        void Compare(string field, string old, string now)
        {
            if (old != now)
                changes.Add(new() { Field = field, Old = old, New = now });
        }

        static string Numbers(WorkWeek week) => string.Join(' ', week.WorkDays.Select(day => (int)day));
        static string Name(Holiday one) => $"{one.ArabicName} {one.FirstDate:yyyy-MM-dd}–{one.LastDate:yyyy-MM-dd}{(one.EveryYear ? " ↻" : "")}";
    }

    private ValidationError Refuse(string code, string? field, LocalText text, params object[] parts) => new(code, field, string.Format(CultureInfo.CurrentCulture, text.ToString(texts), parts));
}

[Route("Services/Tasks/WorkDays/[action]")]
[ConnectionKey("Default"), ServiceAuthorize(TaskPermissions.View)]
public sealed class WorkDaysEndpoint(TaskActors actors, WorkDayStore store) : ServiceEndpoint
{
    [HttpPost]
    public WorkDaysAnswer Retrieve(IDbConnection connection, ServiceRequest request)
    {
        var actor = actors.Current;
        var (week, version) = WorkDayStore.ReadStored(connection, actor.CompanyId);
        return new()
        {
            WorkDays = [.. week.WorkDays.Select(day => (int)day)], FirstDay = (int)week.FirstDay, DayMinutes = week.DayMinutes, Holidays = week.Holidays, Version = version, MayChange = actor.Has(TaskPermissions.Settings),
        };
    }

    [HttpPost]
    public WorkDaysAnswer Save(IUnitOfWork uow, WorkDaysRequest request)
    {
        ArgumentNullException.ThrowIfNull(uow);
        store.Save(uow, actors.Current, request);
        return Retrieve(uow.Connection, request);
    }
}
