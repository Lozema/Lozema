using System.Text.RegularExpressions;

namespace Lozema.Admin.Texts;

/// <summary>What a written text must keep from the text that comes with the application.</summary>
public static partial class TextRules
{
    /// <summary>The places that the code fills in, such as {0} and {total}, each once and in order.</summary>
    public static IReadOnlyList<string> Placeholders(string text) =>
        [.. Placeholder().Matches(text).Select(m => $"{{{m.Groups[1].Value}}}").Distinct().Order(StringComparer.Ordinal)];

    /// <summary>Returns why the text cannot be saved, or null when it can.</summary>
    public static string? Refuse(string text, string shipped, ITextLocalizer texts)
    {
        ArgumentNullException.ThrowIfNull(text);
        ArgumentNullException.ThrowIfNull(shipped);
        if (text.Length > SavedTextRow.LongestText)
            return string.Format(CultureInfo.CurrentCulture, TextManagerTexts.TooLong.ToString(texts), SavedTextRow.LongestText);

        var needed = Placeholders(shipped);
        // A single brace that is left over breaks the text when the code fills it in.
        var broken = Placeholder().Replace(text, "").AsSpan().ContainsAny('{', '}');
        if (broken || !Placeholders(text).SequenceEqual(needed))
            return needed.Count == 0
                ? TextManagerTexts.NoPlaceholders.ToString(texts)
                : string.Format(CultureInfo.CurrentCulture, TextManagerTexts.Placeholders.ToString(texts), string.Join(" ", needed));

        return Tag().IsMatch(text) && !Tag().IsMatch(shipped) ? TextManagerTexts.NoHtml.ToString(texts) : null;
    }

    [GeneratedRegex(@"\{(\w+)[^{}]*\}")]
    private static partial Regex Placeholder();

    [GeneratedRegex("<[a-zA-Z/!?]")]
    private static partial Regex Tag();
}
