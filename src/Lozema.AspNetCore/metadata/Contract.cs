using System.Globalization;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace Lozema.AspNetCore.Metadata;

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

    /// <summary>Yes or no. A record may keep it as 1 and 0.</summary>
    [JsonStringEnumMemberName("yesNo")] YesNo,

    /// <summary>A day.</summary>
    [JsonStringEnumMemberName("date")] Date,

    /// <summary>A day with a time.</summary>
    [JsonStringEnumMemberName("moment")] Moment,

    /// <summary>One of a list.</summary>
    [JsonStringEnumMemberName("choice")] Choice,

    /// <summary>The page draws it itself. <see cref="DescribedField.Control"/> says what with.</summary>
    [JsonStringEnumMemberName("other")] Other,
}

/// <summary>What a text has to be, for a page that offers the right keyboard and for the checks.</summary>
[JsonConverter(typeof(JsonStringEnumConverter<TextShape>))]
public enum TextShape
{
    /// <summary>An address for email.</summary>
    [JsonStringEnumMemberName("email")] Email,

    /// <summary>An address in the web, with http or https.</summary>
    [JsonStringEnumMemberName("url")] Url,
}

/// <summary>What a value means, where a color helps to see it.</summary>
[JsonConverter(typeof(JsonStringEnumConverter<ChoiceTone>))]
public enum ChoiceTone
{
    /// <summary>Nothing special.</summary>
    [JsonStringEnumMemberName("neutral")] Neutral,

    /// <summary>Worth knowing.</summary>
    [JsonStringEnumMemberName("info")] Info,

    /// <summary>Good.</summary>
    [JsonStringEnumMemberName("success")] Success,

    /// <summary>Needs attention.</summary>
    [JsonStringEnumMemberName("warning")] Warning,

    /// <summary>Bad, or stopped.</summary>
    [JsonStringEnumMemberName("danger")] Danger,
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

    /// <summary>It can be given to a new record and never changes after that.</summary>
    public bool SetOnce { get; init; }

    /// <summary>It cannot be given to a new record, only changed later.</summary>
    public bool SetLater { get; init; }

    /// <summary>What a new record begins with: a text, a number, or yes and no.</summary>
    public object? Initial { get; init; }

    /// <summary>The fewest letters, when it is not empty.</summary>
    public int? Shortest { get; init; }

    /// <summary>The most letters.</summary>
    public int? Longest { get; init; }

    /// <summary>What the text has to be.</summary>
    public TextShape? Shape { get; init; }

    /// <summary>A regular expression that the whole text has to fit, in the part of the language that .NET and browsers read alike.</summary>
    public string? Pattern { get; init; }

    /// <summary>What people read when the text does not fit <see cref="Pattern"/>.</summary>
    public string? PatternHint { get; init; }

    /// <summary>What stands in the field while it is empty, for example "Choose a payment".</summary>
    public string? Placeholder { get; init; }

    /// <summary>The smallest number.</summary>
    public decimal? Least { get; init; }

    /// <summary>The largest number.</summary>
    public decimal? Most { get; init; }

    /// <summary>The most digits after the point.</summary>
    public int? Decimals { get; init; }

    /// <summary>The number names a record and counts nothing, so it is written as it stands: 10250, not 10,250.</summary>
    public bool Identifies { get; init; }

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

    /// <summary>The record, or the records, that the field leads to.</summary>
    public DescribedRelation? Relation { get; init; }

    /// <summary>Whether this person may give the field a value.</summary>
    /// <param name="isNew">Whether the record is a new one.</param>
    public bool MayChange(bool isNew) => isNew ? !SetLater && (!ReadOnly || SetOnce) : !ReadOnly;

    /// <summary>The name of a control of the page, for a field that needs one of its own.</summary>
    public string? Control { get; init; }

    /// <summary>What an author adds for the page with <see cref="MetadataExtensionAttribute"/>. A page passes over what it does not know.</summary>
    public IReadOnlyDictionary<string, object>? Extensions { get; init; }
}

/// <summary>Where a field leads.</summary>
/// <param name="To">The key of what it leads to, such as <c>Sales.Category</c>. It may have a form and a list of its own, with rights of their own.</param>
/// <param name="Many">Several records belong to this one, such as the lines of an order.</param>
public sealed record DescribedRelation(string To, bool Many = false)
{
    /// <summary>For one record: the field of this record that has its name. For many: their field that names this record.</summary>
    public string? By { get; init; }
}

/// <summary>A choice as it is kept in the record: a whole number, or a word such as <c>draft</c>.</summary>
[JsonConverter(typeof(Converter))]
public readonly record struct ChoiceValue
{
    private readonly int number;
    private readonly string? word;

    /// <summary>For an enumeration.</summary>
    public ChoiceValue(int number) => this.number = number;

    /// <summary>For a list of words.</summary>
    public ChoiceValue(string word) => this.word = word ?? throw new ArgumentNullException(nameof(word));

    /// <summary>For an enumeration.</summary>
    public static implicit operator ChoiceValue(int number) => new(number);

    /// <summary>For a list of words.</summary>
    public static implicit operator ChoiceValue(string word) => new(word);

    /// <summary>The number in Latin digits, or the word.</summary>
    public override string ToString() => word ?? number.ToString(CultureInfo.InvariantCulture);

    private sealed class Converter : JsonConverter<ChoiceValue>
    {
        public override ChoiceValue Read(ref Utf8JsonReader reader, Type typeToConvert, JsonSerializerOptions options) => reader.TokenType == JsonTokenType.String ? new(reader.GetString()!) : new(reader.GetInt32());

        public override void Write(Utf8JsonWriter writer, ChoiceValue value, JsonSerializerOptions options)
        {
            if (value.word is { } word)
                writer.WriteStringValue(word);
            else
                writer.WriteNumberValue(value.number);
        }
    }
}

/// <summary>One of the values of a field.</summary>
/// <param name="Value">As it is in the record.</param>
/// <param name="Text">What people read.</param>
public sealed record DescribedChoice(ChoiceValue Value, string Text)
{
    /// <summary>What it means. From <see cref="ToneAttribute"/>.</summary>
    public ChoiceTone? Tone { get; init; }
}

/// <summary>What this person may do with such records. The server checks it again each time.</summary>
/// <param name="Create">Add one.</param>
/// <param name="Change">Change one.</param>
/// <param name="Remove">Delete one.</param>
public sealed record DescribedRights(bool Create, bool Change, bool Remove);

/// <summary>A form or a list, as one person may see it.</summary>
/// <param name="Version">A page that knows only older versions says so and draws nothing wrong.</param>
/// <param name="Key">The name that the page asks for.</param>
/// <param name="Fields">In the order of the class. What the person may not read is not among them.</param>
public sealed record DescribedData(int Version, string Key, IReadOnlyList<DescribedField> Fields)
{
    /// <summary>What people call it, such as "Categories".</summary>
    public string? Label { get; init; }

    /// <summary>The field that tells one record from all others. It is not among <see cref="Fields"/> when nobody needs to see it.</summary>
    public string? IdField { get; init; }

    /// <summary>The field with the name of the record.</summary>
    public string? NameField { get; init; }

    /// <summary>What this person may do. Null when the definition says nothing of it.</summary>
    public DescribedRights? Rights { get; init; }

    /// <summary>What an author adds for the page, for the whole of it.</summary>
    public IReadOnlyDictionary<string, object>? Extensions { get; init; }
}

/// <summary>One form or list that this person may open.</summary>
/// <param name="Key">The name that the page asks for.</param>
public sealed record DescribedName(string Key)
{
    /// <summary>What people call it.</summary>
    public string? Label { get; init; }
}

/// <summary>All that this person may open.</summary>
/// <param name="Version">As in <see cref="DescribedData"/>.</param>
/// <param name="Forms">In the order of their keys.</param>
/// <param name="Lists">In the order of their keys.</param>
public sealed record DescribedNames(int Version, IReadOnlyList<DescribedName> Forms, IReadOnlyList<DescribedName> Lists);
