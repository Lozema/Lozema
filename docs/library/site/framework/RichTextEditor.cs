using Lozema.AspNetCore.Files;
using Lozema.AspNetCore.Text;

namespace Shop;

/// <summary>The server cleans the text again before it saves it: a request can hold anything, whatever the editor wrote.</summary>
public static class ProductDescriptions
{
    /// <param name="html">What the editor sent.</param>
    /// <param name="ownFiles">The files of this product. A picture of another record, or of another site, is left out.</param>
    public static string? Clean(string? html, IReadOnlySet<Guid> ownFiles) =>
        RichText.Clean(html, address => LozemaFiles.IdOf(address, "/files") is { } id && ownFiles.Contains(id));

    /// <summary>For the search and for one line in a list.</summary>
    public static string? Words(string? html) => RichText.TextOf(html);
}
