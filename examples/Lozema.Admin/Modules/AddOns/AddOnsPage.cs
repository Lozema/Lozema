using Lozema.Admin.Host.Identity;
using Lozema.Admin.Settings;
using Lozema.Modules;
using Lozema.Modules.Hosting;
using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.AddOns;

[PageAuthorize(AddOnPermissions.Manage)]
public sealed class AddOnsPage(IOptions<ModuleOptions> options) : Controller
{
    [HttpGet("~/modules")]
    public IActionResult Index() => View("~/Modules/AddOns/AddOnsPage.cshtml", options.Value);
}

/// <summary>What a manifest says, in the language of the reader.</summary>
public class AddOnItem
{
    public required string Id { get; init; }
    public required string Name { get; init; }
    public required string About { get; init; }
    public required string Version { get; init; }
    public required string Publisher { get; init; }
    /// <summary>The name in the settings of the server for the key that signed it. Null when it is not signed.</summary>
    public string? SignedBy { get; init; }
    public required string License { get; init; }
    public string? Homepage { get; init; }
    public required string Core { get; init; }
    public required IReadOnlyList<string> Dependencies { get; init; }
    public required IReadOnlyList<string> Rights { get; init; }
}

public sealed class WaitingAddOn : AddOnItem
{
    /// <summary>Why it cannot be installed now. Empty when it can.</summary>
    public required IReadOnlyList<string> Obstacles { get; init; }
}

public sealed class InstalledAddOn : AddOnItem
{
    public required bool IsActive { get; init; }
    public required DateTime InstalledDate { get; init; }
    /// <summary>Why it does not run although it is switched on.</summary>
    public string? Problem { get; init; }
    /// <summary>Its first page. Null when it has none, or does not run.</summary>
    public string? Address { get; init; }
}

public sealed class AddOnsResponse : ServiceResponse
{
    public required IReadOnlyList<InstalledAddOn> Installed { get; init; }
    public required IReadOnlyList<WaitingAddOn> Waiting { get; init; }
}

public sealed class AddOnRequest : ServiceRequest
{
    public string? Id { get; set; }
    public string? Version { get; set; }
    /// <summary>For removing: also its tables and settings.</summary>
    public bool EraseData { get; set; }
}

[Route("Services/AddOns/[action]")]
[ConnectionKey("Default"), ServiceAuthorize(AddOnPermissions.Manage)]
public sealed class AddOnEndpoint(ModuleManager manager, ModuleStore store, ModuleRuntime runtime, ITextLocalizer texts) : ServiceEndpoint
{
    [HttpPost]
    public async Task<AddOnsResponse> List(CancellationToken cancellationToken)
    {
        await using var connection = await store.OpenAsync(cancellationToken);
        var modules = await ModuleStore.InstalledAsync(connection, cancellationToken);
        var installed = new List<InstalledAddOn>();
        var waiting = new List<WaitingAddOn>();
        foreach (var stored in await ModuleStore.PackagesAsync(connection, cancellationToken))
        {
            var module = modules.Find(one => one.Id == stored.Id && one.Version == stored.Version);
            ModuleManifest? manifest = null;
            try
            {
                manifest = (await ModuleStore.PackageAsync(connection, stored.Id, stored.Version, cancellationToken))?.Manifest;
            }
            catch (ModulePackageException) when (module is not null)
            {
                // Its problem says so. It stays in the list, so that somebody can remove it.
            }
            catch (ModulePackageException)
            {
                continue;
            }
            if (module is null)
            {
                if (manifest is not null)
                    waiting.Add(Waiting(manifest, stored, modules.Exists(one => one.Id == stored.Id)
                        ? [new(ModuleObstacles.InstalledAlready)] : await manager.ObstaclesAsync(manifest, cancellationToken)));
                continue;
            }
            installed.Add(Installed(module, stored, manifest));
        }
        return new() { Installed = installed, Waiting = waiting };
    }

    /// <summary>One file in a form. It is stored and read, and nothing of it runs.</summary>
    [HttpPost, RequiresRecentPassword, RequestSizeLimit(ModulePackage.LargestFile + 100_000), RequestFormLimits(MultipartBodyLengthLimit = ModulePackage.LargestFile + 100_000)]
    public Task<ServiceResponse> Upload(IFormFile file, CancellationToken cancellationToken) => RunAsync(async () =>
    {
        ArgumentNullException.ThrowIfNull(file);
        using var content = new MemoryStream((int)file.Length);
        await file.CopyToAsync(content, cancellationToken);
        await manager.AddAsync(content.ToArray(), SavedViews.IdOf(User), cancellationToken);
    });

    [HttpPost, RequiresRecentPassword]
    public Task<ServiceResponse> Discard(AddOnRequest request, CancellationToken cancellationToken) => RunAsync(() => manager.DiscardAsync(IdOf(request), VersionOf(request), cancellationToken));

    // From here on the work goes to its end, also when the browser is closed: half an installation helps nobody.

    [HttpPost, RequiresRecentPassword]
    public Task<ServiceResponse> Install(AddOnRequest request) => RunAsync(() => manager.InstallAsync(IdOf(request), VersionOf(request), SavedViews.IdOf(User), CancellationToken.None));

    [HttpPost, RequiresRecentPassword]
    public Task<ServiceResponse> TurnOn(AddOnRequest request) => RunAsync(() => manager.ActivateAsync(IdOf(request), CancellationToken.None));

    [HttpPost, RequiresRecentPassword]
    public Task<ServiceResponse> TurnOff(AddOnRequest request) => RunAsync(() => manager.DeactivateAsync(IdOf(request), CancellationToken.None));

    [HttpPost, RequiresRecentPassword]
    public Task<ServiceResponse> Remove(AddOnRequest request) => RunAsync(() => manager.RemoveAsync(IdOf(request), request.EraseData, CancellationToken.None));

    private async Task<ServiceResponse> RunAsync(Func<Task> work)
    {
        try
        {
            await work();
            return new();
        }
        catch (ModuleRefusalException refusal)
        {
            throw new ValidationError(refusal.Code, null, AddOnObstacleTexts.Of(refusal, texts));
        }
    }

    private static string IdOf(AddOnRequest request) => request?.Id is { Length: > 0 } id ? id : throw new ModuleRefusalException(ModuleObstacles.NotFound);
    private static SemanticVersion VersionOf(AddOnRequest request) => SemanticVersion.TryParse(request.Version, out var version) ? version : throw new ModuleRefusalException(ModuleObstacles.NotFound);

    private static string Said(ModuleText text) => text.In(CultureInfo.CurrentUICulture.TwoLetterISOLanguageName);
    private static List<string> DependenciesOf(ModuleManifest? module) => [.. (module?.Dependencies ?? new Dictionary<string, VersionRange>()).Select(one => $"{one.Key} {one.Value}")];
    private static List<string> RightsOf(ModuleManifest? module) => [.. (module?.Rights ?? []).Select(right => Said(right.Name))];

    private WaitingAddOn Waiting(ModuleManifest manifest, StoredPackage stored, IReadOnlyList<ModuleRefusalException> obstacles) => new()
    {
        Id = manifest.Id,
        Name = Said(manifest.Name),
        About = Said(manifest.Description),
        Version = manifest.Version.ToString(),
        Publisher = manifest.Publisher,
        SignedBy = stored.Publisher,
        License = manifest.License,
        Homepage = manifest.Homepage?.AbsoluteUri,
        Core = manifest.Core.ToString(),
        Dependencies = DependenciesOf(manifest),
        Rights = RightsOf(manifest),
        Obstacles = [.. obstacles.Select(obstacle => AddOnObstacleTexts.Of(obstacle, texts))],
    };

    private InstalledAddOn Installed(InstalledModule module, StoredPackage stored, ModuleManifest? manifest) => new()
    {
        Id = module.Id,
        Name = manifest is null ? module.Id : Said(manifest.Name),
        About = manifest is null ? "" : Said(manifest.Description),
        Version = module.Version.ToString(),
        Publisher = manifest?.Publisher ?? "",
        SignedBy = stored.Publisher,
        License = manifest?.License ?? "",
        Homepage = manifest?.Homepage?.AbsoluteUri,
        Core = manifest?.Core.ToString() ?? "",
        Dependencies = DependenciesOf(manifest),
        Rights = RightsOf(manifest),
        IsActive = module.IsActive,
        InstalledDate = module.InstalledDate,
        Problem = module.Problem is null ? null : AddOnObstacleTexts.Of(ModuleRefusalException.FromText(module.Problem), texts),
        Address = runtime.Current.Running.TryGetValue(module.Id, out var running) && running.Runner.Registration.Find(ModuleCallKind.Page, "") is not null ? $"~/m/{module.Id}" : null,
    };
}
