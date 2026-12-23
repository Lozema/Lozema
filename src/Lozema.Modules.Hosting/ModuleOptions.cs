namespace Lozema.Modules.Hosting;

/// <summary>The section <c>Modules</c> of the settings.</summary>
public sealed class ModuleOptions
{
    public const string Section = "Modules";

    /// <summary>With false no module runs. The core does not need any.</summary>
    public bool Enabled { get; set; } = true;

    /// <summary>
    /// The public keys of the publishers whose modules may be installed, by a name of your choice. A module runs with the rights of the
    /// application, so a key belongs here only when you trust its holder as much as the application itself.
    /// </summary>
    public Dictionary<string, string> TrustedPublishers { get; } = [];

    /// <summary>For development only: takes packages that nobody signed, or somebody unknown.</summary>
    public bool AllowUnsigned { get; set; }

    /// <summary>How long a module may take for one answer.</summary>
    public int CallSeconds { get; set; } = 10;

    /// <summary>How often the server looks for events, and for modules that another server switched on or off.</summary>
    public int LookSeconds { get; set; } = 5;

    /// <summary>What stands in front of every address when the application does not own its whole domain, such as <c>/office</c>.</summary>
    public string PathBase { get; set; } = "";

    /// <summary>The database of the running application.</summary>
    public string ConnectionString { get; set; } = "";

    /// <summary>A second database user that may make tables. Empty when the first one may.</summary>
    public string MigrationConnectionString { get; set; } = "";

    /// <summary>The name of the trusted publisher who signed exactly this package. Throws when nobody did, unless unsigned packages are allowed; then it is null.</summary>
    public string? PublisherOf(ModulePackage package)
    {
        ArgumentNullException.ThrowIfNull(package);
        return TrustedPublishers.Where(one => package.IsSignedBy(one.Value)).Select(one => one.Key).FirstOrDefault() ?? (AllowUnsigned
            ? null
            : throw new ModuleRefusalException(package.Signature is null ? ModuleObstacles.NotSigned : ModuleObstacles.UnknownPublisher, package.Signature?.KeyId ?? ""));
    }
}
