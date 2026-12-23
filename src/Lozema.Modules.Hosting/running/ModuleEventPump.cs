using System.Text.Json;
using Npgsql;

namespace Lozema.Modules.Hosting;

/// <summary>
/// Brings events to the modules that listen to them, and notices modules that another server switched on or off. Every module has its own
/// place in the list of events in the database, so an event is not lost when a server stops. It can come twice.
/// </summary>
public sealed partial class ModuleEventPump(ModuleStore store, ModuleRuntime runtime, ModuleManager manager, IModuleHost host, IOptions<ModuleOptions> options, ILogger<ModuleEventPump> log) : BackgroundService
{
    /// <summary>After so many failures in a row an event is passed over, so that the next ones arrive.</summary>
    public const int MostTries = 5;
    private const int AtOnce = 100;
    private const int KeptDays = 7;

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        if (!options.Value.Enabled)
            return;
        using var timer = new PeriodicTimer(TimeSpan.FromSeconds(options.Value.LookSeconds));
        do
        {
            try
            {
                await manager.RecoverAsync(stoppingToken).ConfigureAwait(false);
                await runtime.RefreshAsync(stoppingToken).ConfigureAwait(false);
                await DeliverAsync(stoppingToken).ConfigureAwait(false);
            }
            catch (Exception error) when (error is NpgsqlException or TimeoutException)
            {
                LogNoDatabase(error);
            }
        }
        while (await timer.WaitForNextTickAsync(stoppingToken).ConfigureAwait(false));
    }

    /// <summary>Delivers everything that waits.</summary>
    public async Task DeliverAsync(CancellationToken cancellationToken)
    {
        foreach (var module in runtime.Current.Running.Values.Where(module => module.Runner.Registration.Events.Count > 0))
            await DeliverAsync(module, cancellationToken).ConfigureAwait(false);
        await using var connection = await store.OpenAsync(cancellationToken).ConfigureAwait(false);
        await connection.RunAsync($"""DELETE FROM "ModuleEvents" WHERE "Time" < now() - interval '{KeptDays} days'""", cancellationToken).ConfigureAwait(false);
    }

    private async Task DeliverAsync(RunningModule module, CancellationToken cancellationToken)
    {
        var id = module.Manifest.Id;
        await using var connection = await store.OpenAsync(cancellationToken).ConfigureAwait(false);
        // One server at a time for each module. The lock belongs to the connection, so it is given back before the connection returns to the pool.
        if (!await connection.OneAsync<bool>("SELECT pg_try_advisory_lock(hashtextextended('lozema-module-events:' || $1, 0))", cancellationToken, id).ConfigureAwait(false))
            return;
        try
        {
            var places = await connection.ReadAsync("""SELECT "CoreEvent", "ModuleEvent" FROM "Modules" WHERE "ModuleId" = $1 AND "IsActive" """, row => (Core: row.GetInt64(0), Module: row.GetInt64(1)), cancellationToken, id).ConfigureAwait(false);
            if (places is not [var place])
                return;
            await DeliverAsync(connection, module, "CoreEvent", place.Core, after => host.CoreEventsAsync(connection, after, AtOnce, cancellationToken), cancellationToken).ConfigureAwait(false);
            await DeliverAsync(connection, module, "ModuleEvent", place.Module, after => ModuleEventsAsync(connection, after, cancellationToken), cancellationToken).ConfigureAwait(false);
        }
        finally
        {
            await connection.RunAsync("SELECT pg_advisory_unlock(hashtextextended('lozema-module-events:' || $1, 0))", CancellationToken.None, id).ConfigureAwait(false);
        }
    }

    private async Task DeliverAsync(NpgsqlConnection connection, RunningModule module, string column, long place, Func<long, Task<IReadOnlyList<NumberedEvent>>> read, CancellationToken cancellationToken)
    {
        while (await read(place).ConfigureAwait(false) is { Count: > 0 } events)
            foreach (var one in events)
            {
                if (module.Runner.Registration.Hears(one.Event.Name) && !await HeardAsync(connection, module, one, cancellationToken).ConfigureAwait(false))
                    return;
                place = one.Number;
                await connection.RunAsync($"""UPDATE "Modules" SET {Sql.Name(column)} = $2, "EventTries" = 0 WHERE "ModuleId" = $1""", cancellationToken, module.Manifest.Id, place).ConfigureAwait(false);
            }
    }

    /// <summary>False when it failed and comes again at the next look.</summary>
    private async Task<bool> HeardAsync(NpgsqlConnection connection, RunningModule module, NumberedEvent one, CancellationToken cancellationToken)
    {
        try
        {
            await runtime.RunAsync(module, new(ModuleCallKind.Event, one.Event.Name, ModuleCaller.Application, one.CompanyId,
                ModuleRequest.Empty with { Body = JsonSerializer.SerializeToElement(one.Event, ModuleJson.Options) }), cancellationToken).ConfigureAwait(false);
            return true;
        }
        catch (Exception error) when (error is ModuleFailedException or ModuleProblem)
        {
            var tries = await connection.OneAsync<int>("""UPDATE "Modules" SET "EventTries" = "EventTries" + 1 WHERE "ModuleId" = $1 RETURNING "EventTries" """, cancellationToken, module.Manifest.Id).ConfigureAwait(false);
            if (tries < MostTries)
                return false;
            LogGivenUp(module.Manifest.Id, one.Event.Name, one.Event.Id, tries);
            return true;
        }
    }

    /// <summary>
    /// An event gets its number before its transaction ends, so a smaller number can appear later. Events are read only up to the start of the
    /// oldest transaction that still runs.
    /// </summary>
    public const string OnlySettled = """ "Time" < (SELECT coalesce(min(xact_start), now()) - interval '100 milliseconds' FROM pg_stat_activity WHERE datname = current_database()) """;

    private static async Task<IReadOnlyList<NumberedEvent>> ModuleEventsAsync(NpgsqlConnection connection, long after, CancellationToken cancellationToken) =>
        await connection.ReadAsync($"""
            SELECT "ModuleEventId", "CompanyId", "Name", "Time", "Data"::text FROM "ModuleEvents" WHERE "ModuleEventId" > $1 AND {OnlySettled} ORDER BY "ModuleEventId" LIMIT {AtOnce}
            """, row => new NumberedEvent(row.GetInt64(0), row.GetInt32(1), new($"module-{row.GetInt64(0)}", row.GetString(2), new DateTimeOffset(row.GetDateTime(3)), JsonSerializer.Deserialize<JsonElement>(row.GetString(4)))),
            cancellationToken, after).ConfigureAwait(false);

    [LoggerMessage(1, LogLevel.Error, "Modules were not looked after this time")]
    private partial void LogNoDatabase(Exception error);
    [LoggerMessage(2, LogLevel.Error, "Module {Module} could not handle the event {Name} ({Id}) in {Tries} tries. It is passed over.")]
    private partial void LogGivenUp(string module, string name, string id, int tries);
}
