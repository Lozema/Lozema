namespace Lozema.Admin.Audit;

/// <summary>
/// Moves entries older than 12 months from the daily log to the archive, once a day. The database decides which ones are old enough
/// and loses none (M202612240100_AuditArchive). "Audit:ArchiveDaily" turns it off; the command "archive-audit" does it at once.
/// </summary>
public sealed partial class AuditArchiver(ISqlConnections connections, IConfiguration settings, TimeProvider clock, ILogger<AuditArchiver> log) : BackgroundService
{
    private const int AtOnce = 2000;
    private static readonly TimeSpan AfterStart = TimeSpan.FromMinutes(1);
    private static readonly TimeSpan Day = TimeSpan.FromDays(1);

    /// <summary>In small transactions, so that nobody waits. Returns how many it moved.</summary>
    public int Move(CancellationToken cancellationToken = default)
    {
        using var connection = connections.NewFor<AuditEntryRow>();
        var all = 0;
        for (int moved; !cancellationToken.IsCancellationRequested; all += moved)
            if ((moved = connection.Query<int>("SELECT lozema_archive_audit_entries(@AtOnce)", new { AtOnce }).Single()) == 0)
                break;
        return all;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        if (!settings.GetValue("Audit:ArchiveDaily", true))
            return;
        for (var wait = AfterStart; ; wait = Day)
        {
            await Task.Delay(wait, clock, stoppingToken);
            try
            {
                if (Move(stoppingToken) is > 0 and var moved)
                    LogMoved(moved);
            }
            catch (System.Data.Common.DbException exception)
            {
                LogFailed(exception);
            }
        }
    }

    [LoggerMessage(1, LogLevel.Information, "{Entries} old entries of the audit log moved to the archive")]
    private partial void LogMoved(int entries);

    [LoggerMessage(2, LogLevel.Error, "The audit log could not be archived; the next try is tomorrow")]
    private partial void LogFailed(Exception exception);
}
