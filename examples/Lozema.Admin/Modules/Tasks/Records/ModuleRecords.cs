using System.Data;
using Lozema.Admin.AddOns;
using Lozema.AspNetCore;
using Lozema.Modules;
using Lozema.Modules.Hosting;

namespace Lozema.Admin.Tasks;

/// <summary>
/// The records of installed modules. A module that is switched off, fails or takes too long has none for the moment: its links stay stored and come back with it.
/// </summary>
public sealed class ModuleRecords(ModuleRuntime modules) : ITaskRecordSource
{
    /* Somebody waits for the page of a task, and it is complete without the records of a slow module. */
    private static readonly TimeSpan Longest = TimeSpan.FromSeconds(3);

    public ITaskRecordProvider? Find(string recordType) =>
        recordType?.Split('/') is [var id, var key] && modules.Current.Running.TryGetValue(id, out var running) && running.Manifest.Records.FirstOrDefault(kind => kind.Key == key) is { } kind
            ? new Kind(modules, running.Manifest, kind) : null;

    /// <summary>The kind of record that this page of a module shows, or null.</summary>
    public static ModuleRecordKind? ShownOn(ModuleManifest module, string page)
    {
        ArgumentNullException.ThrowIfNull(module);
        return module.Records.FirstOrDefault(kind => kind.Page == page);
    }

    private sealed class Kind(ModuleRuntime modules, ModuleManifest module, ModuleRecordKind kind) : ITaskRecordProvider
    {
        public string RecordType => module.RecordType(kind.Key);
        public LocalText Name => new(ModuleNames.RecordKey(module, kind));

        public IEnumerable<TaskRecord> Read(IDbConnection connection, TaskActor actor, IReadOnlyCollection<string> recordIds)
        {
            ArgumentNullException.ThrowIfNull(actor);
            var name = connection.Query<string>("""SELECT "Username" FROM "Users" WHERE "UserId" = @UserId""", new { actor.UserId }).FirstOrDefault() ?? "";
            var caller = new ModuleCaller(actor.UserId, name, CultureInfo.CurrentUICulture.TwoLetterISOLanguageName,
                module.RightsWith([.. module.Rights.Select(right => right.Key).Where(key => actor.Has(module.RightName(key)))]));
            var page = $"/m/{module.Id}{(kind.Page.Length > 0 ? "/" + kind.Page : "")}";
            var icon = LozemaIcons.Has(kind.Icon) ? kind.Icon : "box";
            return [.. Ask(caller, actor.CompanyId, recordIds).Select(one => new TaskRecord(RecordType, one.Id, one.Title, one.Detail, $"{page}?id={Uri.EscapeDataString(one.Id)}", icon))];
        }

        private IReadOnlyList<ModuleRecord> Ask(ModuleCaller caller, int companyId, IReadOnlyCollection<string> ids)
        {
            using var limit = new CancellationTokenSource(Longest);
            try
            {
                return modules.RecordsAsync(module.Id, kind.Key, ids, caller, companyId, limit.Token).GetAwaiter().GetResult();
            }
            catch (OperationCanceledException)
            {
                return [];
            }
        }
    }
}
