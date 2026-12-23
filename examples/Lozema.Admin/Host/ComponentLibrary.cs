using Microsoft.Extensions.FileProviders;

namespace Lozema.Admin.Host;

/// <summary>
/// The component library and the theme editor beside the application, for the private staging server only. They are plain files that
/// the deployment puts into the folder "library". The password of the server protects them like every other address.
/// </summary>
public static class ComponentLibrary
{
    public const string Folder = "library";

    public static void UseComponentLibrary(this WebApplication app)
    {
        ArgumentNullException.ThrowIfNull(app);
        var files = Path.Combine(app.Environment.ContentRootPath, Folder);
        if (!app.Environment.IsStaging() || !Directory.Exists(files))
            return;
        app.UseFileServer(new FileServerOptions { RequestPath = "/" + Folder, FileProvider = new PhysicalFileProvider(files), RedirectToAppendTrailingSlash = true });
    }
}
