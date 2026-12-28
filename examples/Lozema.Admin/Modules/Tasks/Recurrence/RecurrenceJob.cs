using Lozema.Admin.Host.Jobs;

namespace Lozema.Admin.Tasks;

/// <summary>Makes the next tasks. Each series has a transaction of its own, so one that fails does not stop the others.</summary>
public sealed partial class RecurrenceJob(ISqlConnections connections, SeriesDesk series, ILogger<RecurrenceJob> log) : IJob
{
    private const string Unknown = "Exception";

    public string Key => "recurring-tasks";
    public LocalText Name => RecurrenceTexts.JobName;
    public LocalText About => RecurrenceTexts.JobAbout;
    public LocalText Result => RecurrenceTexts.JobResult;
    public TimeSpan Every => TimeSpan.FromMinutes(5);

    public Task<int> RunAsync(CancellationToken cancellationToken)
    {
        using var connection = connections.NewByKey("Default");
        var made = 0;
        foreach (var id in connection.Query<int>("""SELECT "SeriesId" FROM "TaskSeries" WHERE NOT "IsPaused" AND NOT "IsOver" ORDER BY "SeriesId" """).ToList())
        {
            cancellationToken.ThrowIfCancellationRequested();
            made += Make(id);
        }
        return Task.FromResult(made);
    }

    private int Make(int id)
    {
        try
        {
            using var connection = connections.NewByKey("Default");
            using var uow = new UnitOfWork(connection);
            var made = series.MakeDue(uow, id);
            uow.Commit();
            return made;
        }
        catch (ValidationError refused)
        {
            // Such as a person who left, or a project in the archive. The page of the task says so, and the next run tries again.
            LogRefused(id, refused.ErrorCode);
            Keep(id, refused.ErrorCode is { Length: > 0 and <= 60 } code ? code : Unknown);
            return 0;
        }
#pragma warning disable CA1031 // Whatever goes wrong with one series is written down, and the others get their tasks.
        catch (Exception exception) when (exception is not OperationCanceledException)
        {
            LogFailed(exception, id);
            try
            {
                Keep(id, Unknown);
            }
            catch (Exception lost) when (lost is not OperationCanceledException)
            {
                LogFailed(lost, id);
            }
            return 0;
        }
#pragma warning restore CA1031
    }

    private void Keep(int id, string code)
    {
        using var connection = connections.NewByKey("Default");
        connection.Execute("""UPDATE "TaskSeries" SET "Problem" = @code WHERE "SeriesId" = @id""", new { id, code });
    }

    [LoggerMessage(1, LogLevel.Warning, "The next task of series {Series} was refused: {Code}")]
    private partial void LogRefused(int series, string? code);

    [LoggerMessage(2, LogLevel.Error, "The next task of series {Series} could not be made")]
    private partial void LogFailed(Exception exception, int series);
}
