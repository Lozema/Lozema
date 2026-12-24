using System.Globalization;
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
        if (IsHere(app.Environment))
            app.UseFileServer(new FileServerOptions { RequestPath = "/" + Folder, FileProvider = new PhysicalFileProvider(FilesOf(app.Environment)), RedirectToAppendTrailingSlash = true });
    }

    /// <summary>Its lines in the side menu, in the language of the reader. None where the library is not delivered.</summary>
    public static IReadOnlyList<MenuPage> Pages(IWebHostEnvironment environment)
    {
        if (!IsHere(environment))
            return [];
        var start = $"~/{Folder}/{CultureInfo.CurrentUICulture.TwoLetterISOLanguageName}/";
        return
        [
            new(LibraryTexts.Section, LibraryTexts.Components, "cards", start + "index.html", Words: "كومبوننت عناصر أزرار حقول design system components buttons fields"),
            new(LibraryTexts.Section, LibraryTexts.ThemeEditor, "palette", start + "theme-editor.html", Words: "ثيم ألوان theme colors tokens"),
        ];
    }

    /// <summary>These are no pages of the application itself.</summary>
    public static bool Has(MenuPage page)
    {
        ArgumentNullException.ThrowIfNull(page);
        return page.Address.StartsWith($"~/{Folder}/", StringComparison.Ordinal);
    }

    private static string FilesOf(IWebHostEnvironment environment) => Path.Combine(environment.ContentRootPath, Folder);

    private static bool IsHere(IWebHostEnvironment environment) => environment.IsStaging() && Directory.Exists(FilesOf(environment));
}

[NestedLocalTexts(Prefix = "Site.Library.")]
public static class LibraryTexts
{
    public static readonly LocalText Section = "نظام التصميم";
    public static readonly LocalText Components = "مكتبة المكونات";
    public static readonly LocalText ThemeEditor = "محرر المظهر";
}
