using System.Collections.Frozen;
using System.Text.Json;
using Microsoft.AspNetCore.Html;

namespace Lozema.AspNetCore;

/// <summary>The icons of the design for Razor pages: <c>@LozemaIcons.Of("menu")</c>. An icon is decoration; the button or the text beside it carries the name.</summary>
public static class LozemaIcons
{
    private static readonly FrozenDictionary<string, HtmlString> all = Load();

    public static IEnumerable<string> Names => all.Keys;

    /// <summary>For a name that does not come from the own code.</summary>
    public static bool Has(string? name) => name is not null && all.ContainsKey(name);

    /// <summary>The markup of an icon of <c>src/Lozema.Core/icons</c>. An unknown name is a mistake in the page and throws.</summary>
    public static IHtmlContent Of(string name) => all[name];

    /* "node build/build.mjs" writes the file from the icons of the design, so there is one list and not two. */
    private static FrozenDictionary<string, HtmlString> Load()
    {
        using var file = typeof(LozemaIcons).Assembly.GetManifestResourceStream("Lozema.icons.json")!;
        return JsonSerializer.Deserialize<Dictionary<string, string>>(file)!.ToFrozenDictionary(icon => icon.Key, icon => new HtmlString(icon.Value), StringComparer.Ordinal);
    }
}
