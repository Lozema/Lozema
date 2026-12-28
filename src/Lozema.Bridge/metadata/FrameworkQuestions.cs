using System.Globalization;
using System.Text.Json;
using System.Text.Json.Nodes;
using Lozema.AspNetCore.Metadata;
using Microsoft.Extensions.DependencyInjection;
using Serenity;
using Serenity.Data;
using Serenity.Services;

namespace Lozema.Bridge.Metadata;

/// <summary>Turns what a page asks in words of Lozema into requests of the admin framework.</summary>
public static class FrameworkQuestions
{
    /// <summary>Reads definitions of the admin framework for the engine, and holds saves to them. The engine itself comes from <c>AddLozemaMetadata</c>.</summary>
    public static IServiceCollection AddFrameworkMetadata(this IServiceCollection services) => services.AddSingleton<IMetadataAdapter, FrameworkMetadata>();

    /// <summary>The request for one page of a list. A question that this person may not ask is refused.</summary>
    /// <param name="question">What the page sent.</param>
    /// <param name="list">The list as this person may see it, from <see cref="MetadataEngine.List"/>.</param>
    public static ListRequest ToRequest(this ListQuestion question, DescribedData list)
    {
        ArgumentNullException.ThrowIfNull(question);
        if (!question.IsOfferedBy(list))
            throw Refused();
        return new()
        {
            ContainsText = question.Search,
            Criteria = ToCriteria(question.Filters, list),
            Sort = [.. question.Sort.Select(one => new SortBy(one.Field, one.IsDown))],
            Skip = question.Skip,
            Take = question.Take,
        };
    }

    /// <summary>The conditions alone, such as for a chart. Null when there are none.</summary>
    public static BaseCriteria? ToCriteria(IReadOnlyList<ListFilter> filters, DescribedData list)
    {
        ArgumentNullException.ThrowIfNull(list);
        if (!ListQuestion.AreOffered(filters, list))
            throw Refused();
        JsonNode? all = null;
        foreach (var one in filters)
        {
            var next = ConditionOf(one, list.Fields.First(field => field.Name == one.Field).Kind);
            all = all is null ? next : new JsonArray(all, "and", next);
        }
        return all is null ? null : JSON.Parse<BaseCriteria>(all.ToJsonString());
    }

    private static ValidationError Refused() => new("InvalidQuestion", "Filters", "The list does not offer what was asked.");

    /// <summary>The same as <c>criteria.ts</c>. Both run <c>tests/description/filters.json</c>.</summary>
    private static JsonArray ConditionOf(ListFilter filter, FieldKind kind)
    {
        var value = filter.Value ?? default;
        var isText = kind is FieldKind.Text or FieldKind.LongText;
        JsonArray field() => [filter.Field];
        JsonArray missing() => ["is null", field()];
        JsonNode? given(JsonElement one) => JsonNode.Parse(one.GetRawText());
        JsonNode? whole() => isText ? value.GetString()!.Trim() : given(value);
        return filter.Operator switch
        {
            ListOperator.Contains => Like(field(), "like", "%", value, "%"),
            ListOperator.Without => new JsonArray(Like(field(), "not like", "%", value, "%"), "or", missing()),
            ListOperator.Starts => Like(field(), "like", "", value, "%"),
            ListOperator.Ends => Like(field(), "like", "%", value, ""),
            ListOperator.Is => new JsonArray(field(), "=", whole()),
            ListOperator.IsNot => new JsonArray(new JsonArray(field(), "!=", whole()), "or", missing()),
            ListOperator.More => new JsonArray(field(), ">", given(value)),
            ListOperator.AtLeast => new JsonArray(field(), ">=", given(value)),
            ListOperator.Less => new JsonArray(field(), "<", given(value)),
            ListOperator.AtMost => new JsonArray(field(), "<=", given(value)),
            // A column may hold a time as well, so a day is everything from its start to the start of the next one.
            ListOperator.On => new JsonArray(new JsonArray(field(), ">=", given(value)), "and", new JsonArray(field(), "<", NextDay(value))),
            ListOperator.Before => new JsonArray(field(), "<", given(value)),
            ListOperator.After => new JsonArray(field(), ">=", NextDay(value)),
            ListOperator.Between => new JsonArray(new JsonArray(field(), ">=", given(value[0])), "and",
                kind == FieldKind.Number ? new JsonArray(field(), "<=", given(value[1])) : new JsonArray(field(), "<", NextDay(value[1]))),
            ListOperator.OneOf => new JsonArray(field(), "in", new JsonArray(given(value))),
            ListOperator.NoneOf => new JsonArray(new JsonArray(field(), "not in", new JsonArray(given(value))), "or", missing()),
            ListOperator.Empty => isText ? new JsonArray(missing(), "or", new JsonArray(field(), "=", "")) : missing(),
            ListOperator.Filled => isText ? new JsonArray(new JsonArray("is not null", field()), "and", new JsonArray(field(), "!=", "")) : new JsonArray("is not null", field()),
            _ => throw Refused(),
        };
    }

    /// <summary>The signs that mean something in a search pattern are searched as themselves.</summary>
    private static JsonArray Like(JsonArray field, string sign, string before, JsonElement value, string after)
    {
        var text = value.GetString()!.Trim();
        var safe = string.Concat(text.Select(one => one is '!' or '%' or '_' or '[' ? $"!{one}" : one.ToString()));
        return safe == text ? [field, sign, before + safe + after] : [field, sign, before + safe + after, "!"];
    }

    private static string NextDay(JsonElement day) => DateOnly.ParseExact(day.GetString()!, "yyyy-MM-dd", CultureInfo.InvariantCulture).AddDays(1).ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
}
