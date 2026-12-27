namespace Lozema.AspNetCore.Metadata;

/// <summary>
/// Adds something for the page to a field, or to a whole form or list. It stands on the property that exists already, or on that of its row, so nothing is described
/// twice. Use it as it is, or derive an attribute with a name of its own. It is about looks only: a right or a limit does not belong here.
/// </summary>
/// <param name="name">A page that does not know it passes over it.</param>
/// <param name="value">A text, a number, or yes and no.</param>
[AttributeUsage(AttributeTargets.Property | AttributeTargets.Class, AllowMultiple = true)]
public class MetadataExtensionAttribute(string name, object value) : Attribute
{
    /// <summary>The name in <see cref="DescribedField.Extensions"/>.</summary>
    public string Name { get; } = name;

    /// <summary>The value in <see cref="DescribedField.Extensions"/>.</summary>
    public object Value { get; } = value;
}

/// <summary>The field takes the whole width of a form.</summary>
[AttributeUsage(AttributeTargets.Property)]
public sealed class WideAttribute() : MetadataExtensionAttribute("wide", true);

/// <summary>The limits of a number are checked, and a page that breaks one says so, but the field does not name them beforehand: nobody comes near them.</summary>
[AttributeUsage(AttributeTargets.Property)]
public sealed class QuietLimitsAttribute() : MetadataExtensionAttribute("quietLimits", true);

/// <summary>The language of the text, when it is not that of the reader, such as the English name of a product. The field then has its direction and its keyboard.</summary>
/// <param name="language"><c>ar</c> or <c>en</c>.</param>
[AttributeUsage(AttributeTargets.Property)]
public sealed class WrittenInAttribute(string language) : MetadataExtensionAttribute("writtenIn", language)
{
    /// <summary><c>ar</c> or <c>en</c>.</summary>
    public string Language { get; } = language;
}

/// <summary>The form that a text must have, with words for the person. The page shows the words, and the server refuses a save with the same ones, in the language of the reader.</summary>
/// <param name="expression">For the whole text, in the part of regular expressions that C# and JavaScript share.</param>
/// <param name="hint">What is expected, or the key of that text.</param>
[AttributeUsage(AttributeTargets.Property)]
public sealed class PatternAttribute(string expression, string hint) : Attribute
{
    /// <summary>The value in <see cref="DescribedField.Pattern"/>.</summary>
    public string Expression { get; } = expression;

    /// <summary>The words in <see cref="DescribedField.PatternHint"/>.</summary>
    public string Hint { get; } = hint;
}

/// <summary>The page draws the field with a control of its own, which has this name there.</summary>
/// <param name="name">Such as <c>color</c>.</param>
[AttributeUsage(AttributeTargets.Property)]
public sealed class ControlAttribute(string name) : Attribute
{
    /// <summary>The name in <see cref="DescribedField.Control"/>.</summary>
    public string Name { get; } = name;
}

/// <summary>What a value of an enumeration means. Tables, lists and cards then show it as a badge.</summary>
/// <param name="tone">The meaning, not a color.</param>
[AttributeUsage(AttributeTargets.Field)]
public sealed class ToneAttribute(ChoiceTone tone) : Attribute
{
    /// <summary>The value in <see cref="DescribedChoice.Tone"/>.</summary>
    public ChoiceTone Tone { get; } = tone;
}

/// <summary>Gives the definition of a database row to pages, for a row that has no class for its form or its list. Without it such a row is given to nobody.</summary>
[AttributeUsage(AttributeTargets.Class)]
public sealed class DescribedAttribute : Attribute
{
    /// <summary>Only as a list, such as for a log or for records that change in steps of their own. Then no form of it is given to pages.</summary>
    public bool ListOnly { get; init; }

    /// <summary>People know the records by their number, such as orders, so the list shows it.</summary>
    public bool ShowsNumber { get; init; }
}
