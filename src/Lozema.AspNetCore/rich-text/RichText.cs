using System.Text.RegularExpressions;
using AngleSharp;
using AngleSharp.Dom;
using AngleSharp.Html.Parser;
using Ganss.Xss;

namespace Lozema.AspNetCore.Text;

/// <summary>
/// Formatted text from people, cleaned before it is stored. It keeps what <c>RichTextEditor</c> writes, the lists of
/// <c>src/Lozema.React/rich-text/allowed.ts</c>, and drops everything else. A test compares the lists.
/// </summary>
public static partial class RichText
{
    /// <summary>The tags, and the attributes of each.</summary>
    public static IReadOnlyDictionary<string, string[]> Allowed { get; } = new Dictionary<string, string[]>
    {
        ["p"] = ["dir", "data-align"], ["br"] = [], ["h2"] = ["dir", "data-align"], ["h3"] = ["dir", "data-align"], ["strong"] = [], ["em"] = [], ["a"] = ["href", "rel", "target"],
        ["ul"] = ["dir"], ["ol"] = ["dir", "start", "type"], ["li"] = [], ["table"] = ["dir"], ["tbody"] = [], ["tr"] = [], ["th"] = ["colspan", "rowspan"], ["td"] = ["colspan", "rowspan"],
        ["img"] = ["src", "alt", "data-size", "data-place"],
    };

    /// <summary>The attributes that hold one of a few words.</summary>
    public static IReadOnlyDictionary<string, string[]> Choices { get; } = new Dictionary<string, string[]>
    {
        ["data-align"] = ["start", "center", "end"], ["data-size"] = ["small", "medium", "large", "full"], ["data-place"] = ["start", "center", "end"],
    };

    private static readonly HashSet<string> NoWords = new(["script", "style", "iframe", "object", "embed", "noscript", "template", "title", "textarea", "select", "svg", "math", "head", "xmp", "noembed", "noframes"], StringComparer.OrdinalIgnoreCase);

    private static readonly HtmlSanitizer Cleaner = Make();

    /// <summary>Null when nothing is left that somebody could read or see.</summary>
    /// <param name="html">What the page sent.</param>
    /// <param name="isOwnPicture">
    /// Whether an address is a picture that belongs to the record of the text. Only addresses of this site are asked about. Without it there are no pictures.
    /// </param>
    public static string? Clean(string? html, Func<string, bool>? isOwnPicture = null)
    {
        if (string.IsNullOrWhiteSpace(html))
            return null;
        using var page = Cleaner.SanitizeDom(html);
        var body = page.Body!;
        foreach (var picture in body.QuerySelectorAll("img"))
        {
            // Without a description it says nothing to whoever cannot see it. An empty one means that it is decoration.
            var isKept = isOwnPicture is not null && picture.HasAttribute("alt") && picture.GetAttribute("src") is { } address && IsOfThisSite(address) && isOwnPicture(address);
            if (!isKept)
                picture.Remove();
        }
        return WordsOf(body) is null && body.QuerySelector("img") is null ? null : body.ChildNodes.ToHtml(HtmlSanitizer.DefaultOutputFormatter).Trim();
    }

    /// <summary>The words alone with the descriptions of the pictures, for a search or a line of a list. Parts of the text do not run into each other.</summary>
    public static string? TextOf(string? html)
    {
        if (string.IsNullOrWhiteSpace(html))
            return null;
        using var page = new HtmlParser().ParseDocument(html);
        return WordsOf(page.Body!);
    }

    /// <summary>The addresses of the pictures in a text, to find those that nobody uses any more.</summary>
    public static IReadOnlyList<string> PicturesOf(string? html)
    {
        if (string.IsNullOrWhiteSpace(html))
            return [];
        using var page = new HtmlParser().ParseDocument(html);
        return [.. page.QuerySelectorAll("img").Select(picture => picture.GetAttribute("src")).OfType<string>().Distinct(StringComparer.Ordinal)];
    }

    private static string? WordsOf(IElement body)
    {
        var parts = body.Descendants().Select(node => node switch
        {
            IText text => text.Data,
            IElement { LocalName: "img" } picture => picture.GetAttribute("alt"),
            _ => null,
        });
        return Spaces().Replace(string.Join(' ', parts.Where(part => part is not null)), " ").Trim() is { Length: > 0 } words ? words : null;
    }

    /// <summary>A path from the root, and nothing that a browser would read as another server or another folder.</summary>
    private static bool IsOfThisSite(string address) =>
        address.StartsWith('/') && !address.StartsWith("//", StringComparison.Ordinal) && !address.Contains("..", StringComparison.Ordinal) && !address.Any(sign => sign is '\\' or '%' || char.IsControl(sign) || char.IsWhiteSpace(sign));

    private static HtmlSanitizer Make()
    {
        var cleaner = new HtmlSanitizer(new HtmlSanitizerOptions
        {
            AllowedTags = Allowed.Keys.ToHashSet(StringComparer.OrdinalIgnoreCase),
            AllowedAttributes = Allowed.Values.SelectMany(names => names).ToHashSet(StringComparer.OrdinalIgnoreCase),
            AllowedSchemes = new HashSet<string>(["http", "https", "mailto", "tel"], StringComparer.OrdinalIgnoreCase),
            UriAttributes = new HashSet<string>(["href", "src"], StringComparer.OrdinalIgnoreCase),
        });
        // The words of a heading or a frame that is not allowed stay as words. What a browser would not show as words goes with its tag.
        cleaner.KeepChildNodes = true;
        cleaner.RemovingTag += (_, e) =>
        {
            if (NoWords.Contains(e.Tag.LocalName))
                e.Tag.TextContent = "";
        };
        cleaner.PostProcessNode += (_, e) =>
        {
            if (e.Node is not IElement element)
                return;
            var known = Allowed.GetValueOrDefault(element.LocalName) ?? [];
            foreach (var one in element.Attributes.Where(one => !known.Contains(one.Name) || (Choices.TryGetValue(one.Name, out var words) && !words.Contains(one.Value))).ToList())
                element.RemoveAttribute(one.Name);
            if (element.LocalName == "a")
            {
                // As the editor writes them, whatever the request said.
                element.SetAttribute("rel", "noopener noreferrer nofollow");
                element.SetAttribute("target", "_blank");
            }
        };
        return cleaner;
    }

    [GeneratedRegex(@"\s+")]
    private static partial Regex Spaces();
}
