using System.Text.RegularExpressions;
using Lozema.Admin.Settings;

namespace Lozema.Admin.Host;

public static partial class ShellLook
{
    /// <summary>The theme as the script of the frame keeps it on the device: the id, and what takes its place.</summary>
    public static string ThemeChoice(Appearance look)
    {
        ArgumentNullException.ThrowIfNull(look);
        return look.Theme + (look.HighContrast ? ".contrast" : look.DarkWithDevice ? ".device" : "");
    }

    /// <summary>Two letters for a person without a picture, as <c>initials</c> of the design does it.</summary>
    public static string Initials(string? name) => string.Join(' ',
        Other().Replace(name ?? "", "").Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries).Take(2)
            .Select(word => System.Globalization.StringInfo.GetNextTextElement(word.Length > 3 && word.StartsWith("ال", StringComparison.Ordinal) ? word[2..] : word)));

    [GeneratedRegex(@"[^\p{L}\p{N}\s]")]
    private static partial Regex Other();
}
