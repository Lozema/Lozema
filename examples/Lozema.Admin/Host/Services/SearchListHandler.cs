using Lozema.AspNetCore.Search;

namespace Lozema.Admin.Host.Services;

/// <summary>
/// A list whose search box follows the Arabic rules. Every typed word must be in one of the quick search fields, in any order.
/// Fields that are not texts, such as numbers, are compared with everything that was typed, as usual.
/// A condition that a text contains something follows the same rules.
/// </summary>
public abstract class SearchListHandler<TRow>(IRequestContext context) : ListRequestHandlerAsync<TRow>(context)
    where TRow : class, IRow, new()
{
    /// <summary>Texts to search besides the quick search fields, in SQL as their index is written, unless the request names one field.</summary>
    protected virtual IEnumerable<string> OtherTexts => [];

    /// <summary>The table has a column "SearchText", which the database fills with the searching copies of all quick search fields.</summary>
    protected virtual bool HasSearchText => false;

    /// <summary>
    /// Values that a row asks from another table. One by one that is quick for the hundred rows of a page. When every row of the table
    /// is needed, to sort, to filter, for a page far behind or for an export, they are taken from this instead, all at once.
    /// </summary>
    protected virtual IReadOnlyList<Together> AllTogether => [];

    protected override string? MapFieldExpression(IField field, SqlQuery query)
    {
        ArgumentNullException.ThrowIfNull(query);
        foreach (var values in AllTogether)
        {
            if (field is not Field own || !values.Fields.TryGetValue(own.PropertyName ?? own.Name, out var expression) || !NeedsAll(values))
                continue;
            query.EnsureJoin(new LeftJoin($"({values.Query})", values.Alias, new Criteria($"{values.Alias}.{values.Key} = T0.{values.Key}")));
            return expression;
        }

        return base.MapFieldExpression(field, query);
    }

    protected override void ApplyFieldEqualityFilter(SqlQuery query, Field field, object? value)
    {
        ArgumentNullException.ThrowIfNull(query);
        // The framework would compare what the field says of itself.
        if (value is string text && AllowFilterField(field) && MapFieldExpression(field, query) is not null)
            query.Where(ToCriteria(field) == text);
        else
            base.ApplyFieldEqualityFilter(query, field, value);
    }

    /// <summary>From here on a page counts as far behind.</summary>
    private const int Far = 1000;

    private bool NeedsAll(Together values)
    {
        if (Request.Skip >= Far || (Request.Take == 0 && ExecutionMode != ListExecutionMode.QueryCapture))
            return true;
        var conditions = Request.Criteria is { IsEmpty: false } criteria ? criteria.ToStringIgnoreParams() : "";
        return values.Fields.Keys.Any(name => Request.Sort?.Any(sort => sort.Field == name) == true
            || Request.EqualityFilter?.ContainsKey(name) == true || conditions.Contains(name, StringComparison.Ordinal));
    }

    protected override BaseCriteria ReplaceFieldExpressions(BaseCriteria criteria) =>
        new SearchedConditions(Row, Permissions, Connection.GetDialect(), lookupAccessMode, ToCriteria, AllowFilterField).Process(criteria);

    protected override void ApplyContainsText(SqlQuery query, string? containsText)
    {
        ArgumentNullException.ThrowIfNull(query);
        var fields = GetQuickSearchFields(Request.ContainsField.TrimToNull()).ToList();
        var texts = fields.OfType<StringField>().ToList<Field>();
        var searched = texts.Select(field => ToCriteria(field).ToStringIgnoreParams()).Concat(Request.ContainsField.IsEmptyOrNull() ? OtherTexts : []).ToList();
        var words = ArabicSearch.Words(containsText);
        var isCopied = HasSearchText && Request.ContainsField.IsEmptyOrNull();
        if (searched.Count == 0 || words.Count == 0)
        {
            base.ApplyContainsText(query, containsText);
            return;
        }

        BaseCriteria everyWord = Criteria.Empty;
        foreach (var word in words)
        {
            var name = query.AddParam(word).Name;
            BaseCriteria anyField = isCopied ? new Criteria($"T0.\"SearchText\" LIKE {ArabicSearch.PatternFunction}({name})") : Criteria.Empty;
            foreach (var text in isCopied ? OtherTexts : searched)
                anyField |= new Criteria($"{ArabicSearch.TextFunction}({text}) LIKE {ArabicSearch.PatternFunction}({name})");
            everyWord &= ~anyField;
        }

        var found = ~everyWord;
        // Numbers are typed with ٠-٩ as well.
        containsText = string.Concat(containsText!.Trim().Select(sign => char.IsDigit(sign) ? (char)('0' + (int)char.GetNumericValue(sign)) : sign));
        var id = long.TryParse(containsText, System.Globalization.CultureInfo.InvariantCulture, out var number) ? number : (long?)null;
        var orFalse = false;
        foreach (var field in fields.Except(texts))
            ApplyFieldContainsText(field, containsText, id, ref found, ref orFalse);
        query.Where(~found);
    }
}

/// <param name="Alias">Its name in the query.</param>
/// <param name="Query">One row for each <paramref name="Key"/> that has any value.</param>
/// <param name="Key">The column that both tables share, quoted.</param>
/// <param name="Fields">The field of the row, and its value here.</param>
public sealed record Together(string Alias, string Query, string Key, IReadOnlyDictionary<string, string> Fields);
