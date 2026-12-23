using System.Reflection;
using System.Runtime.Loader;

namespace Lozema.Modules.Hosting;

/// <summary>A module that is loaded and answers calls.</summary>
public interface IModuleRunner : IAsyncDisposable
{
    ModuleRegistration Registration { get; }
    Task<ModuleReply> RunAsync(ModuleCall call, CancellationToken cancellationToken);
}

/// <summary>
/// Runs a module inside the application, for publishers that the server trusts. The module has the rights of the application. It has its own copy of
/// the packages it brings, so two modules can use different versions of one, and its code leaves the memory after it was stopped.
/// </summary>
public sealed class TrustedRunner : IModuleRunner
{
    private readonly ModuleManifest manifest;
    private readonly ModuleServices services;
    private readonly ModuleTexts texts;
    private readonly LoadContext assemblies;
    private readonly ModuleApplication application;

    public TrustedRunner(ModulePackage package, ModuleServices services)
    {
        ArgumentNullException.ThrowIfNull(package);
        (manifest, texts, this.services) = (package.Manifest, package.Texts, services);
        assemblies = new(package);
        try
        {
            application = new(ModuleApplication.Make(assemblies.LoadOwn(package.Manifest.Assembly)), manifest);
        }
        catch
        {
            assemblies.Unload();
            throw;
        }
    }

    public ModuleRegistration Registration => application.Registration;

    public Task<ModuleReply> RunAsync(ModuleCall call, CancellationToken cancellationToken) => application.RunAsync(call, services.ContextFor(manifest, texts, call), cancellationToken);

    public ValueTask DisposeAsync()
    {
        assemblies.Unload();
        return ValueTask.CompletedTask;
    }

    private sealed class LoadContext(ModulePackage package) : AssemblyLoadContext(package.FileName, isCollectible: true)
    {
        public Assembly LoadOwn(string file) => LoadFromStream(new MemoryStream(package.Files["lib/" + file], writable: false),
            package.Files.TryGetValue("lib/" + Path.ChangeExtension(file, ".pdb"), out var symbols) ? new MemoryStream(symbols, writable: false) : null);

        protected override Assembly? Load(AssemblyName assemblyName) =>
            // Null means the copy of the application, which must be the same one for the types of the SDK.
            assemblyName.Name is { } name && name != typeof(LozemaModule).Assembly.GetName().Name && package.Files.ContainsKey($"lib/{name}.dll") ? LoadOwn(name + ".dll") : null;
    }
}
