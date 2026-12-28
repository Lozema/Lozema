using System.Globalization;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace Lozema.AspNetCore.Metadata;

/// <summary>How a value is compared.</summary>
[JsonConverter(typeof(JsonStringEnumConverter<ListOperator>))]
public enum ListOperator
{
    /// <summary>The text has it in it.</summary>
    [JsonStringEnumMemberName("contains")] Contains,

    /// <summary>The text does not have it in it.</summary>
    [JsonStringEnumMemberName("without")] Without,

    /// <summary>The text starts with it.</summary>
    [JsonStringEnumMemberName("starts")] Starts,

    /// <summary>The text ends with it.</summary>
    [JsonStringEnumMemberName("ends")] Ends,

    /// <summary>It is the same.</summary>
    [JsonStringEnumMemberName("is")] Is,

    /// <summary>It is another one, or empty.</summary>
    [JsonStringEnumMemberName("isNot")] IsNot,

    /// <summary>The number is larger.</summary>
    [JsonStringEnumMemberName("more")] More,

    /// <summary>The number is larger or the same.</summary>
    [JsonStringEnumMemberName("atLeast")] AtLeast,

    /// <summary>The number is smaller.</summary>
    [JsonStringEnumMemberName("less")] Less,

    /// <summary>The number is smaller or the same.</summary>
    [JsonStringEnumMemberName("atMost")] AtMost,

    /// <summary>On this day, at any time.</summary>
    [JsonStringEnumMemberName("on")] On,

    /// <summary>Before this day.</summary>
    [JsonStringEnumMemberName("before")] Before,

    /// <summary>After this day.</summary>
    [JsonStringEnumMemberName("after")] After,

    /// <summary>From the first of two values to the second, with both.</summary>
    [JsonStringEnumMemberName("between")] Between,

    /// <summary>One of these.</summary>
    [JsonStringEnumMemberName("oneOf")] OneOf,

    /// <summary>None of these, or empty.</summary>
    [JsonStringEnumMemberName("noneOf")] NoneOf,

    /// <summary>It has no value.</summary>
    [JsonStringEnumMemberName("empty")] Empty,

    /// <summary>It has a value.</summary>
    [JsonStringEnumMemberName("filled")] Filled,
}

/// <summary>One condition on a list.</summary>
/// <param name="Field">The name of the column.</param>
/// <param name="Operator">How it is compared.</param>
/// <param name="Value">A text, a number, a day as <c>2026-12-22</c>, yes or no; two of them for "between", any number for "one of". Null when nothing is compared.</param>
public sealed record ListFilter(string Field, ListOperator Operator, JsonElement? Value);

/// <summary>One step of an order.</summary>
/// <param name="Field">The name of the column.</param>
/// <param name="IsDown">From the largest to the smallest.</param>
public sealed record ListOrder(string Field, bool IsDown);

/// <summary>What a page asks of a list, in words of Lozema. <c>FrameworkQuestions</c> in Lozema.Bridge turns it into a request of the admin framework.</summary>
/// <param name="Search">What a person typed.</param>
/// <param name="Filters">All of them must hold.</param>
/// <param name="Sort">The first step counts most.</param>
/// <param name="Skip">How many records come before the page.</param>
/// <param name="Take">How many records the page has.</param>
public sealed record ListQuestion(string Search, IReadOnlyList<ListFilter> Filters, IReadOnlyList<ListOrder> Sort, int Skip, int Take)
{
    /// <summary>The most records that a page may ask for at once.</summary>
    public const int LargestPage = 1000;

    /// <summary>Whether a person with this description may ask it. Call it before a name from the page comes near the database: only names of the description pass.</summary>
    public bool IsOfferedBy(DescribedData list)
    {
        ArgumentNullException.ThrowIfNull(list);
        return Skip >= 0 && Take is > 0 and <= LargestPage && AreOffered(Filters, list)
            && Sort is not null && Sort.All(one => one is not null && list.Fields.Any(field => field.Name == one.Field && field.Sortable));
    }

    /// <summary>The same for conditions alone, such as those of a chart.</summary>
    public static bool AreOffered(IReadOnlyList<ListFilter> filters, DescribedData list)
    {
        ArgumentNullException.ThrowIfNull(list);
        return filters is not null && filters.All(one => one is not null && list.Fields.FirstOrDefault(field => field.Name == one.Field && field.Filterable) is { } field && Fits(one, field.Kind));
    }

    private static bool Fits(ListFilter filter, FieldKind kind)
    {
        if (filter.Operator is ListOperator.Empty or ListOperator.Filled)
            return kind is not (FieldKind.Other or FieldKind.YesNo);
        if (filter.Value is not { } value)
            return false;
        return (kind, filter.Operator) switch
        {
            (FieldKind.Text or FieldKind.LongText, ListOperator.Contains or ListOperator.Without or ListOperator.Starts or ListOperator.Ends or ListOperator.Is or ListOperator.IsNot) => IsText(value),
            (FieldKind.Number, ListOperator.Is or ListOperator.IsNot or ListOperator.More or ListOperator.AtLeast or ListOperator.Less or ListOperator.AtMost) => IsNumber(value),
            (FieldKind.Number, ListOperator.Between) => IsPair(value, IsNumber),
            (FieldKind.Date or FieldKind.Moment, ListOperator.On or ListOperator.Before or ListOperator.After) => IsDay(value),
            (FieldKind.Date or FieldKind.Moment, ListOperator.Between) => IsPair(value, IsDay),
            (FieldKind.Choice, ListOperator.OneOf or ListOperator.NoneOf) => value.ValueKind == JsonValueKind.Array && value.GetArrayLength() is > 0 and <= LargestPage && value.EnumerateArray().All(one => IsText(one) || IsNumber(one)),
            (FieldKind.YesNo, ListOperator.Is) => value.ValueKind is JsonValueKind.True or JsonValueKind.False,
            _ => false,
        };
    }

    private static bool IsText(JsonElement value) => value.ValueKind == JsonValueKind.String && !string.IsNullOrWhiteSpace(value.GetString());

    private static bool IsNumber(JsonElement value) => value.ValueKind == JsonValueKind.Number && value.TryGetDecimal(out _);

    private static bool IsDay(JsonElement value) => value.ValueKind == JsonValueKind.String && DateOnly.TryParseExact(value.GetString(), "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out _);

    private static bool IsPair(JsonElement value, Func<JsonElement, bool> isOne) => value.ValueKind == JsonValueKind.Array && value.GetArrayLength() == 2 && value.EnumerateArray().All(isOne);
}
