namespace Lozema.AspNetCore;

/// <summary>
/// The six themes, by the id that is stored for a person and written to <c>data-lz-theme</c>.
/// The same list is in <c>src/Lozema.Core/themes/themes.ts</c>; a test compares the two.
/// </summary>
public static class LozemaThemes
{
    /// <summary>Haly Teal, shown when a person has not chosen a theme.</summary>
    public const string Default = "haly";

    public static IReadOnlyList<string> All { get; } =
        ["haly", "haly-red", "lozema-white", "azure-accessible", "azure-classic", "azure-dark"];

    /// <summary>Returns the stored theme when it is known, otherwise the default. A stored value is never trusted as markup.</summary>
    public static string Resolve(string? stored) =>
        stored is not null && All.Contains(stored, StringComparer.Ordinal) ? stored : Default;
}
