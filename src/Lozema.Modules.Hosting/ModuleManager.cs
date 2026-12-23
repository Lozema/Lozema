using Npgsql;

namespace Lozema.Modules.Hosting;

/// <summary>Installs modules, switches them on and off, and removes them. One change at a time, on all servers together.</summary>
public sealed partial class ModuleManager(ModuleStore store, ModuleRuntime runtime, IModuleHost host, IOptions<ModuleOptions> options, IOptions<UpdateOptions> updates, ILogger<ModuleManager> log)
{
    /// <summary>Reads a package and says who signed it. Throws <see cref="ModuleRefusalException"/> when this server does not take it.</summary>
    public (ModulePackage Package, string? Publisher) Check(byte[] content)
    {
        try
        {
            var package = ModulePackage.Read(content);
            return (package, options.Value.PublisherOf(package));
        }
        catch (ModulePackageException error)
        {
            throw new ModuleRefusalException(ModuleObstacles.BadPackage, [.. error.Problems]);
        }
    }

    /// <summary>Stores a package, so that somebody can read what it is before it is installed. Nothing of it runs yet.</summary>
    public async Task<ModuleManifest> AddAsync(byte[] content, int? userId, CancellationToken cancellationToken)
    {
        EnsureOn();
        var (package, publisher) = Check(content);
        await using var turn = await store.LockAsync(cancellationToken).ConfigureAwait(false);
        await using var connection = await store.OpenAsync(cancellationToken).ConfigureAwait(false);
        await connection.RunAsync("""
            INSERT INTO "ModulePackages" ("ModuleId", "Version", "Checksum", "Publisher", "Content", "AddedDate", "AddedUserId") VALUES ($1, $2, $3, $4, $5, now(), $6)
            ON CONFLICT ("ModuleId", "Version") DO NOTHING
            """, cancellationToken, package.Manifest.Id, package.Manifest.Version.ToString(), package.Checksum, publisher, content, userId).ConfigureAwait(false);
        var stored = (await ModuleStore.PackagesAsync(connection, cancellationToken).ConfigureAwait(false)).Single(one => one.Id == package.Manifest.Id && one.Version == package.Manifest.Version);
        return stored.Checksum == package.Checksum ? package.Manifest : throw new ModuleRefusalException(ModuleObstacles.OtherContent);
    }

    /// <summary>Forgets a package that is not installed.</summary>
    public Task DiscardAsync(string id, SemanticVersion version, CancellationToken cancellationToken) => ChangeAsync(async (connection, installed) =>
    {
        if (installed.TryGetValue(id, out var module) && module.Version == version)
            throw new ModuleRefusalException(ModuleObstacles.InstalledAlready);
        await connection.RunAsync("""DELETE FROM "ModulePackages" WHERE "ModuleId" = $1 AND "Version" = $2""", cancellationToken, id, version.ToString()).ConfigureAwait(false);
    }, cancellationToken);

    /// <summary>What stands in the way of installing this package.</summary>
    public async Task<IReadOnlyList<ModuleRefusalException>> ObstaclesAsync(ModuleManifest module, CancellationToken cancellationToken)
    {
        await using var connection = await store.OpenAsync(cancellationToken).ConfigureAwait(false);
        return [.. ModulePlan.Obstacles(module, host.CoreVersion, await ManifestsAsync(connection, cancellationToken).ConfigureAwait(false))];
    }

    /// <summary>
    /// Makes the tables of a stored package and installs it, switched off. After an error nothing is left of it.
    /// </summary>
    public Task InstallAsync(string id, SemanticVersion version, int? userId, CancellationToken cancellationToken) => ChangeAsync(async (connection, installed) =>
    {
        EnsureOn();
        if (installed.ContainsKey(id))
            throw new ModuleRefusalException(ModuleObstacles.InstalledAlready);
        var package = await FindAsync(connection, id, version, cancellationToken).ConfigureAwait(false);
        await EnsureFitsAsync(connection, package.Manifest, cancellationToken).ConfigureAwait(false);
        var running = runtime.Start(package, out var obstacle) ?? throw obstacle!;
        await using var runner = running.Runner;

        await using var migrations = await store.OpenForMigrationsAsync(cancellationToken).ConfigureAwait(false);
        var isNew = await migrations.OneAsync<bool>("SELECT to_regnamespace($1) IS NULL", cancellationToken, ModuleSchema.NameOf(id)).ConfigureAwait(false);
        await using (var change = await migrations.BeginTransactionAsync(cancellationToken).ConfigureAwait(false))
        {
            await ModuleSchema.MigrateAsync(migrations, package, connection.UserName!, cancellationToken).ConfigureAwait(false);
            await change.CommitAsync(cancellationToken).ConfigureAwait(false);
        }
        try
        {
            await runtime.RunAsync(running, Step(ModuleSteps.Installed), cancellationToken).ConfigureAwait(false);
            await using var transaction = await connection.BeginTransactionAsync(cancellationToken).ConfigureAwait(false);
            await connection.RunAsync("""
                INSERT INTO "Modules" ("ModuleId", "Version", "IsActive", "InstalledDate", "InstalledUserId") VALUES ($1, $2, false, now(), $3)
                """, cancellationToken, id, version.ToString(), userId).ConfigureAwait(false);
            host.Record(connection, ModuleActions.Install, package.Manifest, null, version);
            await transaction.CommitAsync(cancellationToken).ConfigureAwait(false);
        }
        catch (Exception error) when (error is ModuleFailedException or ModuleProblem or NpgsqlException or OperationCanceledException)
        {
            // Tables that were kept from an earlier installation stay.
            if (isNew)
                await ModuleSchema.EraseAsync(migrations, id, CancellationToken.None).ConfigureAwait(false);
            if (error is OperationCanceledException or NpgsqlException)
                throw;
            throw new ModuleRefusalException(ModuleObstacles.DoesNotStart, error.Message);
        }
        LogChanged(ModuleActions.Install, id, version);
    }, cancellationToken);

    /// <summary>Switches a module on. The modules that it needs must be on already.</summary>
    public Task ActivateAsync(string id, CancellationToken cancellationToken) => ChangeAsync(async (connection, installed) =>
    {
        EnsureOn();
        var module = Found(installed, id);
        if (module.IsActive)
            return;
        var manifest = (await FindAsync(connection, id, module.Version, cancellationToken).ConfigureAwait(false)).Manifest;
        await EnsureFitsAsync(connection, manifest, cancellationToken).ConfigureAwait(false);
        if (manifest.Dependencies.Keys.FirstOrDefault(other => !installed[other].IsActive) is { } inactive)
            throw new ModuleRefusalException(ModuleObstacles.InactiveDependency, inactive);
        // It hears what happens from now on, and not what happened before.
        await SwitchAsync(connection, id, true, await host.LastCoreEventAsync(connection, cancellationToken).ConfigureAwait(false), cancellationToken).ConfigureAwait(false);
        await runtime.RefreshAsync(cancellationToken).ConfigureAwait(false);
        ModuleRefusalException? problem;
        if (runtime.Current.Running.TryGetValue(id, out var running))
            try
            {
                await runtime.RunAsync(running, Step(ModuleSteps.Activated), cancellationToken).ConfigureAwait(false);
                host.Record(connection, ModuleActions.Activate, manifest, manifest.Version, manifest.Version);
                LogChanged(ModuleActions.Activate, id, module.Version);
                return;
            }
            catch (Exception error) when (error is ModuleFailedException or ModuleProblem)
            {
                problem = new(ModuleObstacles.DoesNotStart, error.Message);
            }
        else
            problem = (await ModuleStore.InstalledAsync(connection, cancellationToken).ConfigureAwait(false)).Single(one => one.Id == id).Problem is { } text ? ModuleRefusalException.FromText(text) : new(ModuleObstacles.DoesNotStart, "");
        await SwitchAsync(connection, id, false, 0, CancellationToken.None).ConfigureAwait(false);
        await runtime.RefreshAsync(CancellationToken.None).ConfigureAwait(false);
        throw problem;
    }, cancellationToken);

    /// <summary>Switches a module off. Its tables and settings stay. A module that another one needs stays on.</summary>
    public Task DeactivateAsync(string id, CancellationToken cancellationToken) => ChangeAsync(async (connection, installed) =>
    {
        var module = Found(installed, id);
        if (!module.IsActive)
            return;
        var manifests = await ManifestsAsync(connection, cancellationToken).ConfigureAwait(false);
        if (manifests.Values.FirstOrDefault(other => installed[other.Id].IsActive && other.Dependencies.ContainsKey(id)) is { } needs)
            throw new ModuleRefusalException(ModuleObstacles.NeededBy, needs.Id);
        await TryStepAsync(id, ModuleSteps.Deactivated, cancellationToken).ConfigureAwait(false);
        await SwitchAsync(connection, id, false, 0, cancellationToken).ConfigureAwait(false);
        if (manifests.TryGetValue(id, out var manifest))
            host.Record(connection, ModuleActions.Deactivate, manifest, module.Version, module.Version);
        await runtime.RefreshAsync(cancellationToken).ConfigureAwait(false);
        LogChanged(ModuleActions.Deactivate, id, module.Version);
    }, cancellationToken);

    /// <summary>Removes a module that is switched off, with the rights that people had for it. Its tables stay for a later installation, unless they are erased too.</summary>
    /// <param name="eraseData">Also removes its tables and settings. Nothing brings them back but a backup.</param>
    public Task RemoveAsync(string id, bool eraseData, CancellationToken cancellationToken) => ChangeAsync(async (connection, installed) =>
    {
        var module = Found(installed, id);
        if (module.IsActive)
            throw new ModuleRefusalException(ModuleObstacles.StillActive);
        var manifests = await ManifestsAsync(connection, cancellationToken).ConfigureAwait(false);
        if (manifests.Values.FirstOrDefault(other => other.Dependencies.ContainsKey(id)) is { } needs)
            throw new ModuleRefusalException(ModuleObstacles.NeededBy, needs.Id);
        if (await PackageOrNullAsync(connection, id, module.Version, cancellationToken).ConfigureAwait(false) is { } package && runtime.Start(package, out _) is { } running)
            await using (running.Runner)
                await TryStepAsync(running, ModuleSteps.Removing, cancellationToken).ConfigureAwait(false);
        if (eraseData)
        {
            await using var migrations = await store.OpenForMigrationsAsync(cancellationToken).ConfigureAwait(false);
            await using var change = await migrations.BeginTransactionAsync(cancellationToken).ConfigureAwait(false);
            await ModuleSchema.EraseAsync(migrations, id, cancellationToken).ConfigureAwait(false);
            await ModuleCopy.RemoveAllAsync(migrations, id, cancellationToken).ConfigureAwait(false);
            await change.CommitAsync(cancellationToken).ConfigureAwait(false);
        }
        await using var transaction = await connection.BeginTransactionAsync(cancellationToken).ConfigureAwait(false);
        if (eraseData)
        {
            await connection.RunAsync("""DELETE FROM "ModuleSettings" WHERE "ModuleId" = $1""", cancellationToken, id).ConfigureAwait(false);
            await connection.RunAsync("""UPDATE "Updates" SET "HasCopy" = false WHERE "Target" = $1""", cancellationToken, id).ConfigureAwait(false);
        }
        await connection.RunAsync("""DELETE FROM "Modules" WHERE "ModuleId" = $1""", cancellationToken, id).ConfigureAwait(false);
        await connection.RunAsync("""DELETE FROM "ModulePackages" WHERE "ModuleId" = $1""", cancellationToken, id).ConfigureAwait(false);
        if (manifests.TryGetValue(id, out var manifest))
        {
            host.ForgetRights(connection, manifest);
            host.Record(connection, eraseData ? ModuleActions.Erase : ModuleActions.Remove, manifest, module.Version, null);
        }
        await transaction.CommitAsync(cancellationToken).ConfigureAwait(false);
        LogChanged(eraseData ? ModuleActions.Erase : ModuleActions.Remove, id, module.Version);
    }, cancellationToken);

    /// <summary>The manifests of the installed modules. One whose package cannot be read is left out.</summary>
    public static async Task<Dictionary<string, ModuleManifest>> ManifestsAsync(NpgsqlConnection connection, CancellationToken cancellationToken)
    {
        var all = new Dictionary<string, ModuleManifest>();
        foreach (var module in await ModuleStore.InstalledAsync(connection, cancellationToken).ConfigureAwait(false))
            if (await PackageOrNullAsync(connection, module.Id, module.Version, cancellationToken).ConfigureAwait(false) is { } package)
                all[module.Id] = package.Manifest;
        return all;
    }

    private async Task ChangeAsync(Func<NpgsqlConnection, Dictionary<string, InstalledModule>, Task> change, CancellationToken cancellationToken)
    {
        try
        {
            await using var turn = await store.LockAsync(cancellationToken).ConfigureAwait(false);
            await using var connection = await store.OpenAsync(cancellationToken).ConfigureAwait(false);
            await RecoverAsync(connection, cancellationToken).ConfigureAwait(false);
            await change(connection, (await ModuleStore.InstalledAsync(connection, cancellationToken).ConfigureAwait(false)).ToDictionary(module => module.Id)).ConfigureAwait(false);
        }
        finally
        {
            // Also after a failure, which may have stopped a module and put it back.
            await runtime.RefreshAsync(CancellationToken.None).ConfigureAwait(false);
        }
    }

    private async Task EnsureFitsAsync(NpgsqlConnection connection, ModuleManifest manifest, CancellationToken cancellationToken)
    {
        if (ModulePlan.Obstacles(manifest, host.CoreVersion, await ManifestsAsync(connection, cancellationToken).ConfigureAwait(false)).FirstOrDefault() is { } obstacle)
            throw obstacle;
    }

    private void EnsureOn()
    {
        if (!options.Value.Enabled)
            throw new ModuleRefusalException(ModuleObstacles.SwitchedOff);
    }

    private static InstalledModule Found(Dictionary<string, InstalledModule> installed, string id) =>
        installed.TryGetValue(id, out var module) ? module : throw new ModuleRefusalException(ModuleObstacles.NotFound);

    private static async Task<ModulePackage> FindAsync(NpgsqlConnection connection, string id, SemanticVersion version, CancellationToken cancellationToken) =>
        await ModuleStore.PackageAsync(connection, id, version, cancellationToken).ConfigureAwait(false) ?? throw new ModuleRefusalException(ModuleObstacles.NotFound);

    private static async Task<ModulePackage?> PackageOrNullAsync(NpgsqlConnection connection, string id, SemanticVersion version, CancellationToken cancellationToken)
    {
        try
        {
            return await ModuleStore.PackageAsync(connection, id, version, cancellationToken).ConfigureAwait(false);
        }
        catch (ModulePackageException)
        {
            return null;
        }
    }

    private static Task<int> SwitchAsync(NpgsqlConnection connection, string id, bool isActive, long coreEvent, CancellationToken cancellationToken) => connection.RunAsync("""
        UPDATE "Modules" SET "IsActive" = $2, "Problem" = NULL, "CoreEvent" = $3, "ModuleEvent" = (SELECT coalesce(max("ModuleEventId"), 0) FROM "ModuleEvents"), "EventTries" = 0 WHERE "ModuleId" = $1
        """, cancellationToken, id, isActive, coreEvent);

    private static ModuleCall Step(string name) => new(ModuleCallKind.Step, name, ModuleCaller.Application, 1, ModuleRequest.Empty);

    private async Task TryStepAsync(string id, string step, CancellationToken cancellationToken)
    {
        if (runtime.Current.Running.TryGetValue(id, out var running))
            await TryStepAsync(running, step, cancellationToken).ConfigureAwait(false);
    }

    /// <summary>A module cannot prevent that it is switched off or removed. The runtime has written its error to the log.</summary>
    private async Task TryStepAsync(RunningModule running, string step, CancellationToken cancellationToken)
    {
        try
        {
            await runtime.RunAsync(running, Step(step), cancellationToken).ConfigureAwait(false);
        }
        catch (Exception error) when (error is ModuleFailedException or ModuleProblem)
        {
            LogStepFailed(running.Manifest.Id, step);
        }
    }

    [LoggerMessage(1, LogLevel.Information, "{Action}: module {Module} {Version}")]
    private partial void LogChanged(string action, string module, SemanticVersion version);
    [LoggerMessage(2, LogLevel.Warning, "Module {Module} failed in the step \"{Step}\", which goes on without it")]
    private partial void LogStepFailed(string module, string step);
}
