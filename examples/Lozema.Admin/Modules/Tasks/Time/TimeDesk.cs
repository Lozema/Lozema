using System.Data;
using Lozema.Admin.Audit;
using Lozema.Admin.Notices;

namespace Lozema.Admin.Tasks;

/// <summary>What a person writes about hours. What is null stays, or is as usual for a new entry.</summary>
public sealed class TimeWish
{
    public int? TaskId { get; set; }
    public DateOnly? Day { get; set; }
    public int? Minutes { get; set; }
    /// <summary>Empty text takes the note away.</summary>
    public string? Note { get; set; }
    public bool? IsBillable { get; set; }
}

public sealed class TimeKey
{
    public int TimeEntryId { get; set; }
    /// <summary>Of the entry as the person saw it.</summary>
    public int Version { get; set; }
}

/// <summary>
/// The only place that writes hours and timers. Everything about the hours of one person waits for one lock, so two windows, a double click
/// or a reviewer at the same moment cannot count anything twice.
/// </summary>
public sealed class TimeDesk(AuditLog log, NoticeStore notices, ITextLocalizer texts, TimeProvider clock)
{
    public const int MostMinutes = 24 * 60, LongestNote = 500, LongestPeriod = 62, MostAtOnce = 500;

    private static readonly TimeEntryRow.RowFields F = TimeEntryRow.Fields;

    private sealed class Timer
    {
        public int? TaskId { get; set; }
        public DateOnly Day { get; set; }
        public DateTime StartedAt { get; set; }
        public int Seconds { get; set; }
        public DateTime? RunningSince { get; set; }
    }

    /// <param name="stopOther">Writes down the hours of the timer that is there already. Without it a second timer is refused.</param>
    public void Start(IUnitOfWork uow, TaskActor actor, int taskId, TimeZoneInfo zone, bool stopOther)
    {
        var connection = Begin(uow, actor);
        MayRecord(connection, actor, taskId);
        if (ReadTimer(connection, actor) is not null)
        {
            if (!stopOther)
                throw Refuse("TimerExists", null, TimeRuleTexts.TimerExists);
            Stop(uow, actor, new());
        }
        var now = clock.GetUtcNow();
        connection.Execute("""INSERT INTO "TaskTimers" ("UserId", "TaskId", "Day", "StartedAt", "RunningSince") VALUES (@UserId, @taskId, @day, @now, @now)""", new { actor.UserId, taskId, day = Today(zone), now });
    }

    /// <summary>Pausing what is paused already, or going on with what runs, changes nothing.</summary>
    public void Pause(IUnitOfWork uow, TaskActor actor, bool isPaused)
    {
        var connection = Begin(uow, actor);
        var timer = ReadTimer(connection, actor) ?? throw Refuse("NoTimer", null, TimeRuleTexts.NoTimer);
        if (timer.RunningSince is null == isPaused)
            return;
        var now = clock.GetUtcNow();
        connection.Execute("""UPDATE "TaskTimers" SET "Seconds" = @seconds, "RunningSince" = @since WHERE "UserId" = @UserId""", new { actor.UserId, seconds = SecondsOf(timer), since = isPaused ? (DateTimeOffset?)null : now });
    }

    /// <summary>Writes the hours down on the day on which the timer was started. A person who may not see the task any more still worked on it.</summary>
    /// <param name="wish">Its minutes take the place of what the timer counted.</param>
    public int Stop(IUnitOfWork uow, TaskActor actor, TimeWish wish)
    {
        ArgumentNullException.ThrowIfNull(wish);
        var connection = Begin(uow, actor);
        var timer = ReadTimer(connection, actor) ?? throw Refuse("NoTimer", null, TimeRuleTexts.NoTimer);
        var minutes = wish.Minutes ?? Math.Max(1, (int)Math.Round(SecondsOf(timer) / 60.0, MidpointRounding.AwayFromZero));
        if (wish.Minutes is null && minutes > MostMinutes)
            throw Refuse("TimerTooLong", nameof(wish.Minutes), TimeRuleTexts.TimerTooLong);
        var id = Insert(connection, actor, new() { TaskId = timer.TaskId, Day = timer.Day, Minutes = minutes, Note = wish.Note, IsBillable = wish.IsBillable ?? false, StartedAt = timer.StartedAt });
        Discard(uow, actor);
        return id;
    }

    /// <summary>Throws the timer away without writing hours.</summary>
    public void Discard(IUnitOfWork uow, TaskActor actor) => Begin(uow, actor).Execute("""DELETE FROM "TaskTimers" WHERE "UserId" = @UserId""", new { actor.UserId });

    public int Create(IUnitOfWork uow, TaskActor actor, TimeWish wish, TimeZoneInfo zone)
    {
        ArgumentNullException.ThrowIfNull(wish);
        var connection = Begin(uow, actor);
        MayRecord(connection, actor, wish.TaskId ?? 0);
        var day = wish.Day ?? Today(zone);
        MustHaveCome(day, zone);
        return Insert(connection, actor, new() { TaskId = wish.TaskId, Day = day, Minutes = wish.Minutes, Note = wish.Note, IsBillable = wish.IsBillable ?? false });
    }

    public void Update(IUnitOfWork uow, TaskActor actor, TimeKey key, TimeWish wish, TimeZoneInfo zone)
    {
        ArgumentNullException.ThrowIfNull(wish);
        var before = Changeable(uow, actor, key);
        var connection = uow.Connection;
        var after = before.Clone();
        if (wish.TaskId is int taskId && taskId != before.TaskId)
        {
            // Whoever corrects the hours of somebody else does not know on what else that person works.
            if (before.UserId != actor.UserId)
                throw Refuse("AccessDenied", nameof(wish.TaskId), TaskRuleTexts.NoRight);
            MayRecord(connection, actor, taskId);
            after.TaskId = taskId;
        }
        if (wish.Day is DateOnly day && day != before.Day)
        {
            MustHaveCome(day, zone);
            after.Day = day;
        }
        after.Minutes = wish.Minutes ?? before.Minutes;
        after.IsBillable = wish.IsBillable ?? before.IsBillable;
        if (wish.Note is not null)
            after.Note = wish.Note.TrimToNull();
        Check(connection, after);
        if (!AuditLog.Compare(before, after).Any())
            return;
        connection.Execute("""
            UPDATE "TimeEntries" SET "TaskId" = @TaskId, "Day" = @Day, "Minutes" = @Minutes, "Note" = @Note, "IsBillable" = @IsBillable, "UpdateDate" = @now, "UpdateUserId" = @me WHERE "TimeEntryId" = @TimeEntryId
            """, new { after.TaskId, after.Day, after.Minutes, after.Note, after.IsBillable, now = clock.GetUtcNow(), me = actor.UserId, after.TimeEntryId });
        Log(connection, before, Read(connection, before.TimeEntryId!.Value));
        TellCorrected(connection, actor, before);
    }

    public void Delete(IUnitOfWork uow, TaskActor actor, TimeKey key)
    {
        var before = Changeable(uow, actor, key);
        uow.Connection.Execute("""DELETE FROM "TimeEntries" WHERE "TimeEntryId" = @TimeEntryId""", new { before.TimeEntryId });
        Log(uow.Connection, before, null);
        TellCorrected(uow.Connection, actor, before);
    }

    /// <summary>Hands in what the person worked in these days, or takes back what nobody has looked at yet.</summary>
    /// <returns>How many entries.</returns>
    public int HandIn(IUnitOfWork uow, TaskActor actor, DateOnly from, DateOnly to, bool isTakenBack)
    {
        CheckPeriod(from, to);
        var connection = Begin(uow, actor);
        var ids = connection.Query<int>("""
            SELECT "TimeEntryId" FROM "TimeEntries" WHERE "UserId" = @UserId AND "CompanyId" = @CompanyId AND "Day" BETWEEN @from AND @to AND "State" = ANY(@states) ORDER BY "TimeEntryId"
            """, new { actor.UserId, actor.CompanyId, from, to, states = isTakenBack ? new[] { TimeState.Submitted } : [TimeState.Open, TimeState.Returned] }).ToList();
        if (ids.Count == 0)
            throw isTakenBack ? Refuse("NothingToTakeBack", null, TimeRuleTexts.NothingToTakeBack) : Refuse("NothingToHandIn", null, TimeRuleTexts.NothingToHandIn);
        foreach (var id in ids)
            Move(connection, actor, Read(connection, id)!, isTakenBack ? TimeState.Open : TimeState.Submitted, null);
        return ids.Count;
    }

    /// <summary>Approves hours of one person, or sends them back with what is wrong. All of them or none.</summary>
    /// <param name="reason">Needed to send something back.</param>
    public void Review(IUnitOfWork uow, TaskActor actor, int userId, IReadOnlyCollection<TimeKey> keys, bool isApproved, string? reason)
    {
        ArgumentNullException.ThrowIfNull(uow);
        ArgumentNullException.ThrowIfNull(actor);
        ArgumentNullException.ThrowIfNull(keys);
        if (!actor.Has(TimePermissions.Review))
            throw Refuse("AccessDenied", null, TaskRuleTexts.NoRight);
        if (userId == actor.UserId)
            throw Refuse("NotYourOwn", null, TimeRuleTexts.NotYourOwn);
        reason = reason.TrimToNull();
        if (reason?.Length > LongestNote || (!isApproved && reason is null))
            throw Refuse("ReasonNeeded", nameof(reason), TimeRuleTexts.ReasonNeeded, LongestNote);
        if (keys.Count is 0 or > MostAtOnce)
            throw Refuse("NotWaiting", null, TimeRuleTexts.NotWaiting);
        var connection = uow.Connection;
        Lock(connection, userId);
        var days = new SortedSet<DateOnly>();
        foreach (var key in keys.OrderBy(one => one.TimeEntryId))
        {
            var entry = Seen(connection, actor, key.TimeEntryId);
            if (entry.UserId != userId)
                throw Refuse("EntityNotFound", null, TimeRuleTexts.NoSuchEntry);
            // An approval counts for what the reviewer saw, and not for what came after it.
            if (entry.Version != key.Version)
                throw DataValidation.ConcurrencyConflictError(texts);
            var mayUndo = !isApproved && entry.State == TimeState.Approved && actor.Has(TimePermissions.Correct);
            if (entry.State != TimeState.Submitted && !mayUndo)
                throw Refuse("NotWaiting", null, TimeRuleTexts.NotWaiting);
            Move(connection, actor, entry, isApproved ? TimeState.Approved : TimeState.Returned, reason);
            days.Add(entry.Day!.Value);
        }
        if (!isApproved)
            Tell(connection, actor, TimeNotices.Returned, userId, days.Min);
    }

    public void CheckPeriod(DateOnly from, DateOnly to, int longest = LongestPeriod)
    {
        if (to < from || to.DayNumber - from.DayNumber >= longest)
            throw Refuse("WrongPeriod", "From", TimeRuleTexts.WrongPeriod, longest);
    }

    public DateOnly Today(TimeZoneInfo zone) => DateOnly.FromDateTime(TimeZoneInfo.ConvertTime(clock.GetUtcNow(), zone).DateTime);

    /// <summary>Whoever may change the task or has to look at it.</summary>
    public static bool MayRecordOn(IDbConnection connection, TaskActor actor, int taskId)
    {
        ArgumentNullException.ThrowIfNull(actor);
        return actor.Has(TaskPermissions.EditOwn) && TaskAccess.RightsTo(connection, actor, [taskId]).TryGetValue(taskId, out var rights)
            && (rights.MayEdit || connection.Query<int>($"""
                SELECT 1 FROM "TaskPeople" m JOIN "Tasks" t USING ("TaskId") WHERE m."TaskId" = @taskId AND m."UserId" = @UserId AND m."Role" = '{TaskPersonRole.Reviewer}' AND t."ArchivedDate" IS NULL
                """, new { taskId, actor.UserId }).Any());
    }

    private void MayRecord(IDbConnection connection, TaskActor actor, int taskId)
    {
        if (!TaskAccess.RightsTo(connection, actor, [taskId]).ContainsKey(taskId))
            throw Refuse("EntityNotFound", F.TaskId.Name, TaskRuleTexts.NoSuchTask);
        if (!MayRecordOn(connection, actor, taskId))
            throw Refuse("MayNotRecord", F.TaskId.Name, TimeRuleTexts.MayNotRecord);
    }

    private static IDbConnection Begin(IUnitOfWork uow, TaskActor actor)
    {
        ArgumentNullException.ThrowIfNull(uow);
        ArgumentNullException.ThrowIfNull(actor);
        Lock(uow.Connection, actor.UserId);
        return uow.Connection;
    }

    private static void Lock(IDbConnection connection, int userId) => connection.Execute("""SELECT pg_advisory_xact_lock(hashtext('Tasks.Time'), @userId)""", new { userId });

    private static Timer? ReadTimer(IDbConnection connection, TaskActor actor) =>
        connection.Query<Timer>("""SELECT "TaskId", "Day", "StartedAt", "Seconds", "RunningSince" FROM "TaskTimers" WHERE "UserId" = @UserId""", new { actor.UserId }).FirstOrDefault();

    private int SecondsOf(Timer timer) => timer.Seconds + (timer.RunningSince is DateTime since ? Math.Max(0, (int)(clock.GetUtcNow().UtcDateTime - since).TotalSeconds) : 0);

    /// <summary>The entry, when this person may change it as it stands. It stays locked until the end of the transaction.</summary>
    private TimeEntryRow Changeable(IUnitOfWork uow, TaskActor actor, TimeKey key)
    {
        ArgumentNullException.ThrowIfNull(uow);
        ArgumentNullException.ThrowIfNull(actor);
        ArgumentNullException.ThrowIfNull(key);
        Lock(uow.Connection, Seen(uow.Connection, actor, key.TimeEntryId).UserId!.Value);
        var entry = Seen(uow.Connection, actor, key.TimeEntryId);
        if (entry.UserId == actor.UserId)
        {
            if (!actor.Has(TaskPermissions.EditOwn))
                throw Refuse("AccessDenied", null, TaskRuleTexts.NoRight);
            if (entry.State == TimeState.Submitted)
                throw Refuse("HandedIn", null, TimeRuleTexts.HandedIn);
            if (entry.State == TimeState.Approved)
                throw Refuse("IsApproved", null, actor.Has(TimePermissions.Correct) ? TimeRuleTexts.NotYourOwn : TimeRuleTexts.IsApproved);
        }
        // What was not handed in yet is still in the hands of the person.
        else if (!actor.Has(TimePermissions.Correct) || TimeState.IsOwn(entry.State))
            throw Refuse("AccessDenied", null, TaskRuleTexts.NoRight);
        return entry.Version == key.Version ? entry : throw DataValidation.ConcurrencyConflictError(texts);
    }

    private TimeEntryRow Seen(IDbConnection connection, TaskActor actor, int id) =>
        connection.Query<int>($"""SELECT 1 FROM "TimeEntries" e WHERE e."TimeEntryId" = @id AND e."CompanyId" = {actor.CompanyId} AND {TimeAccess.SeesTimeOf(actor, "e.\"UserId\"")}""", new { id }).Any()
            ? Read(connection, id)! : throw Refuse("EntityNotFound", null, TimeRuleTexts.NoSuchEntry);

    private static TimeEntryRow? Read(IDbConnection connection, int id) => connection.TryById<TimeEntryRow>(id, query => query.SelectTableFields().Select(F.UserName, F.ReviewerName));

    private int Insert(IDbConnection connection, TaskActor actor, TimeEntryRow entry)
    {
        entry.UserId = actor.UserId;
        entry.Note = entry.Note.TrimToNull();
        Check(connection, entry);
        var id = connection.Query<int>("""
            INSERT INTO "TimeEntries" ("CompanyId", "UserId", "TaskId", "Day", "Minutes", "Note", "IsBillable", "StartedAt", "InsertDate", "InsertUserId")
            VALUES (@CompanyId, @UserId, @TaskId, @Day, @Minutes, @Note, @IsBillable, @StartedAt, @now, @UserId) RETURNING "TimeEntryId"
            """, new { actor.CompanyId, actor.UserId, entry.TaskId, entry.Day, entry.Minutes, entry.Note, entry.IsBillable, entry.StartedAt, now = clock.GetUtcNow() }).Single();
        Log(connection, null, Read(connection, id));
        return id;
    }

    private void Check(IDbConnection connection, TimeEntryRow entry)
    {
        if (entry.Minutes is null or < 1 or > MostMinutes)
            throw Refuse("WrongMinutes", F.Minutes.Name, TimeRuleTexts.WrongMinutes);
        if (entry.Note?.Length > LongestNote)
            throw Refuse("WrongValue", F.Note.Name, TaskRuleTexts.WrongValue);
        var others = connection.Query<int>("""
            SELECT COALESCE(sum("Minutes"), 0)::int FROM "TimeEntries" WHERE "UserId" = @UserId AND "Day" = @Day AND "TimeEntryId" IS DISTINCT FROM @TimeEntryId
            """, new { entry.UserId, entry.Day, entry.TimeEntryId }).Single();
        if (others + entry.Minutes > MostMinutes)
            throw Refuse("DayIsFull", F.Minutes.Name, TimeRuleTexts.DayIsFull);
    }

    private void MustHaveCome(DateOnly day, TimeZoneInfo zone)
    {
        if (day > Today(zone) || day.Year < 2000)
            throw Refuse("FutureDay", F.Day.Name, TimeRuleTexts.FutureDay);
    }

    private void Move(IDbConnection connection, TaskActor actor, TimeEntryRow before, string state, string? reason)
    {
        var now = clock.GetUtcNow();
        var isReviewed = state is TimeState.Approved or TimeState.Returned;
        connection.Execute("""
            UPDATE "TimeEntries" SET "State" = @state, "ReviewerId" = @reviewer, "ReviewedAt" = @reviewed, "ReviewNote" = @reason, "UpdateDate" = @now, "UpdateUserId" = @UserId WHERE "TimeEntryId" = @TimeEntryId
            """, new { state, reviewer = isReviewed ? actor.UserId : (int?)null, reviewed = isReviewed ? now : (DateTimeOffset?)null, reason, now, actor.UserId, before.TimeEntryId });
        Log(connection, before, Read(connection, before.TimeEntryId!.Value));
    }

    private void TellCorrected(IDbConnection connection, TaskActor actor, TimeEntryRow entry)
    {
        if (entry.UserId != actor.UserId)
            Tell(connection, actor, TimeNotices.Corrected, entry.UserId!.Value, entry.Day!.Value);
    }

    private void Tell(IDbConnection connection, TaskActor actor, string kind, int userId, DateOnly day)
    {
        var name = connection.Query<string>("""SELECT "DisplayName" FROM "Users" WHERE "UserId" = @UserId""", new { actor.UserId }).Single();
        var date = day.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
        notices.Tell(connection, kind, userId, $"/tasks/time?day={date}", name, date);
    }

    /// <summary>What somebody wrote about a private task stays out of the log. The hours themselves are what it is for.</summary>
    private void Log(IDbConnection connection, TimeEntryRow? before, TimeEntryRow? after)
    {
        var tasks = new[] { before?.TaskId, after?.TaskId }.OfType<int>().ToArray();
        var isPrivate = connection.Query<int>($"""SELECT 1 FROM "Tasks" WHERE "TaskId" = ANY(@tasks) AND "Visibility" = '{TaskVisibility.Private}'""", new { tasks }).Any();
        var changes = AuditLog.Compare(before, after);
        log.Write(connection, before is null ? AuditActions.Insert : after is null ? AuditActions.Delete : AuditActions.Update, (after ?? before)!,
            isPrivate ? changes.Select(change => change.Field == F.Note.PropertyName ? new() { Field = change.Field, Type = FieldChange.Secret } : change) : changes);
    }

    private ValidationError Refuse(string code, string? field, LocalText text, params object[] parts) => new(code, field, string.Format(CultureInfo.CurrentCulture, text.ToString(texts), parts));
}
