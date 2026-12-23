using Microsoft.Extensions.DependencyInjection;

namespace Lozema.Modules.Hosting;

public static class ModuleHosting
{
    /// <summary>
    /// Adds modules to an application. <typeparamref name="THost"/> connects them with its audit log and its rights. Call
    /// <see cref="ModuleRuntime.RefreshAsync(CancellationToken)"/> before the server takes requests.
    /// </summary>
    public static IServiceCollection AddLozemaModules<THost>(this IServiceCollection services, IConfiguration configuration, Action<ModuleOptions> connect) where THost : class, IModuleHost
    {
        ArgumentNullException.ThrowIfNull(configuration);
        services.AddOptions<ModuleOptions>().Bind(configuration.GetSection(ModuleOptions.Section)).Configure(connect);
        services.AddSingleton<IModuleHost, THost>();
        services.AddSingleton<ModuleStore>();
        services.AddSingleton<ModuleServices>();
        services.AddSingleton<ModuleRuntime>();
        services.AddSingleton<ModuleManager>();
        services.AddSingleton<ModuleEventPump>();
        services.AddHostedService(provider => provider.GetRequiredService<ModuleEventPump>());
        return services;
    }
}
