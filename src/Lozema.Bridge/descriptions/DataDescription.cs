using System.Text.Json.Serialization;

namespace Lozema.Bridge.Descriptions;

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

    /// <summary>The page draws it itself. <see cref="DescribedField.Editor"/> says what the admin framework uses.</summary>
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

    /// <summary>The list can be put in its order.</summary>
    public bool Sortable { get; init; }

    /// <summary>How wide the column is, in pixels.</summary>
    public int? Width { get; init; }

    /// <summary>How a number or a date is written.</summary>
    public string? Format { get; init; }

    /// <summary>The name of the editor in the admin framework, for a page that draws the field itself.</summary>
    public string? Editor { get; init; }

    /// <summary>What the editor was given, such as the key of its list.</summary>
    public IReadOnlyDictionary<string, object?>? EditorOptions { get; init; }
}

/// <summary>A form or a list, as one person may see it.</summary>
/// <param name="Version">A page that knows only older versions says so and draws nothing wrong.</param>
/// <param name="Key">The key of the class in the admin framework.</param>
/// <param name="Fields">In the order of the class. What the person may not read is not among them.</param>
public sealed record DescribedData(int Version, string Key, IReadOnlyList<DescribedField> Fields);
