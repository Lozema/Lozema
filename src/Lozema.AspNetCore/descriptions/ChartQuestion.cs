using System.Text.Json.Serialization;

namespace Lozema.AspNetCore.Descriptions;

/// <summary>What is counted or added up.</summary>
[JsonConverter(typeof(JsonStringEnumConverter<MeasureKind>))]
public enum MeasureKind
{
    /// <summary>How many records. Every list has it.</summary>
    [JsonStringEnumMemberName("count")] Count,

    /// <summary>All values together. Right for amounts and pieces, wrong for a price or a rate.</summary>
    [JsonStringEnumMemberName("sum")] Sum,

    /// <summary>The value in the middle of all.</summary>
    [JsonStringEnumMemberName("average")] Average,
}

/// <summary>How a date is divided.</summary>
[JsonConverter(typeof(JsonStringEnumConverter<DateStep>))]
public enum DateStep
{
    /// <summary>One value for each day, as <c>2026-12-22</c>.</summary>
    [JsonStringEnumMemberName("day")] Day,

    /// <summary>One value for each month, as <c>2026-12</c>.</summary>
    [JsonStringEnumMemberName("month")] Month,
}

/// <summary>Says that a column of a list can be added up or averaged in a chart. The admin framework has no word for it. A number without it is never offered, because a sum of prices says nothing.</summary>
[AttributeUsage(AttributeTargets.Property)]
public sealed class MeasureAttribute(params MeasureKind[] kinds) : Attribute
{
    /// <summary>What is offered for the column.</summary>
    public IReadOnlyList<MeasureKind> Kinds { get; } = kinds;
}

/// <summary>Says that a number is an amount of money, such as <c>[Currency("SAR")]</c>. Tables, forms and charts then write it alike.</summary>
[AttributeUsage(AttributeTargets.Property)]
public sealed class CurrencyAttribute(string code) : Attribute
{
    /// <summary>Three letters, as in ISO 4217.</summary>
    public string Code { get; } = code;
}

/// <summary>What a chart is divided by.</summary>
/// <param name="Field">The name of the column.</param>
/// <param name="Step">For a date only, and then always.</param>
public sealed record ChartPart(string Field, DateStep? Step);

/// <summary>What a chart asks about a list.</summary>
/// <param name="Measure">What is counted or added up.</param>
/// <param name="Of">The column of a sum or an average. Null for a count.</param>
/// <param name="By">What it is divided by.</param>
/// <param name="Split">Divides each value once more.</param>
public sealed record ChartQuestion(MeasureKind Measure, string? Of, ChartPart By, ChartPart? Split)
{
    /// <summary>Whether a person with this description may ask it. Call it before a name from the page comes near the database: only names of the description pass.</summary>
    public bool IsOfferedBy(DescribedData list)
    {
        ArgumentNullException.ThrowIfNull(list);
        return IsMeasure(list) && IsPart(list, By) && (Split is null || (Split.Field != By?.Field && IsPart(list, Split)));
    }

    private bool IsMeasure(DescribedData list) => Measure == MeasureKind.Count
        ? Of is null
        : Of is not null && list.Fields.Any(one => one.Name == Of && one.Measures?.Contains(Measure) == true);

    private static bool IsPart(DescribedData list, ChartPart? part) => part is not null && list.Fields.Any(one => one.Name == part.Field && one.Filterable && one.Kind switch
    {
        FieldKind.Choice or FieldKind.YesNo => part.Step is null,
        FieldKind.Date or FieldKind.Moment => part.Step is DateStep.Day or DateStep.Month,
        _ => false,
    });
}
