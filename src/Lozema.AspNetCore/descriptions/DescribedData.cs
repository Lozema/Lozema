using System.Text.Json.Serialization;

namespace Lozema.AspNetCore.Descriptions;

/// <summary>What draws a field. A page uses the component that fits.</summary>
[JsonConverter(typeof(JsonStringEnumConverter<FieldKind>))]
public enum FieldKind
{
    /// <summary>One line.</summary>
    [JsonStringEnumMemberName("text")] Text,

    /// <summary>Several lines.</summary>
    [JsonStringEnumMemberName("longText")] LongText,

    /// <summary>A number.</summary>
    [JsonStringEnumMemberName("number")] Number,

    /// <summary>Yes or no.</summary>
    [JsonStringEnumMemberName("yesNo")] YesNo,

    /// <summary>A day.</summary>
    [JsonStringEnumMemberName("date")] Date,

    /// <summary>A day with a time.</summary>
    [JsonStringEnumMemberName("moment")] Moment,

    /// <summary>One of a list.</summary>
    [JsonStringEnumMemberName("choice")] Choice,

    /// <summary>The page draws it itself. <see cref="DescribedField.Editor"/> says what for.</summary>
    [JsonStringEnumMemberName("other")] Other,
}

/// <summary>One field of a form, or one column of a list, for one person and in one language.</summary>
/// <param name="Name">The name in the record.</param>
/// <param name="Label">What people read.</param>
/// <param name="Kind">What draws it.</param>
public sealed record DescribedField(string Name, string Label, FieldKind Kind)
{
    /// <summary>A second line that explains the field.</summary>
    public string? Hint { get; init; }

    /// <summary>The section or tab that it stands in.</summary>
    public string? Section { get; init; }

    /// <summary>It must not stay empty.</summary>
    public bool Required { get; init; }

    /// <summary>This person sees it and cannot change it.</summary>
    public bool ReadOnly { get; init; }

    /// <summary>The most letters.</summary>
    public int? Longest { get; init; }

    /// <summary>The smallest number.</summary>
    public decimal? Least { get; init; }

    /// <summary>The largest number.</summary>
    public decimal? Most { get; init; }

    /// <summary>The most digits after the point.</summary>
    public int? Decimals { get; init; }

    /// <summary>The number is an amount of money in this currency.</summary>
    public string? Currency { get; init; }

    /// <summary>What a chart may do with the number.</summary>
    public IReadOnlyList<MeasureKind>? Measures { get; init; }

    /// <summary>What can be chosen, when the server knows it already. A list that lives in the database is brought by the page, with its own rights.</summary>
    public IReadOnlyList<DescribedChoice>? Choices { get; init; }

    /// <summary>The list can be put in its order.</summary>
    public bool Sortable { get; init; }

    /// <summary>Its place in the order that the list has at first, from 1. A negative one goes down.</summary>
    public int? SortOrder { get; init; }

    /// <summary>The list can be filtered by it.</summary>
    public bool Filterable { get; init; }

    /// <summary>Its filter stands above the list at first. People can put others there.</summary>
    public bool FilterFirst { get; init; }

    /// <summary>How wide the column is, in pixels.</summary>
    public int? Width { get; init; }

    /// <summary>How a number or a date is written.</summary>
    public string? Format { get; init; }

    /// <summary>The name of a special editor, for a page that draws the field itself.</summary>
    public string? Editor { get; init; }

    /// <summary>What the editor was given, such as the key of its list.</summary>
    public IReadOnlyDictionary<string, object?>? EditorOptions { get; init; }
}

/// <summary>One of the values of a field.</summary>
/// <param name="Value">As it is in the record.</param>
/// <param name="Text">What people read.</param>
public sealed record DescribedChoice(int Value, string Text);

/// <summary>A form or a list, as one person may see it.</summary>
/// <param name="Version">A page that knows only older versions says so and draws nothing wrong.</param>
/// <param name="Key">The name that the page asks for.</param>
/// <param name="Fields">In the order of the class. What the person may not read is not among them.</param>
public sealed record DescribedData(int Version, string Key, IReadOnlyList<DescribedField> Fields);
