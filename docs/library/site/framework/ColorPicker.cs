using System.Text.RegularExpressions;
using Serenity.Services;

namespace Shop;

public static partial class StoredColor
{
    /// <summary>A color goes into a style later, so the server takes only the two forms that the panel gives, and only names it knows.</summary>
    public static string Check(string? value, IReadOnlySet<string> tokens)
    {
        ArgumentNullException.ThrowIfNull(tokens);
        if (value is not null && Hex().IsMatch(value))
            return value;
        if (value is not null && Token().Match(value) is { Success: true } match && tokens.Contains(match.Groups[1].Value))
            return value;
        throw new ValidationError("Color", "Color", "اختر لونًا من اللوحة." /* Choose a color from the panel. */);
    }

    [GeneratedRegex(@"\A#[0-9a-f]{6}([0-9a-f]{2})?\z", RegexOptions.CultureInvariant)]
    private static partial Regex Hex();

    [GeneratedRegex(@"\Avar\(--lozema-([a-z0-9-]+)\)\z", RegexOptions.CultureInvariant)]
    private static partial Regex Token();
}
