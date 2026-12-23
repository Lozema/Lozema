using Lozema.AspNetCore.Search;

namespace Lozema.Admin.Host.Services;

/// <summary>
/// A list whose search box follows the Arabic rules. Every typed word must be in one of the quick search fields, in any order.
/// Fields that are not texts, such as numbers, are compared with everything that was typed, as usual.
/// </summary>
public abstract class SearchListHandler<TRow>(IRequestContext context) : ListRequestHandlerAsync<TRow>(context)
    where TRow : class, IRow, new()
{
    protected override void ApplyContainsText(SqlQuery query, string? containsText)
    {
        ArgumentNullException.ThrowIfNull(query);
        var fields = GetQuickSearchFields(Request.ContainsField.TrimToNull()).ToList();
        var texts = fields.OfType<StringField>().ToList<Field>();
        var words = ArabicSearch.Words(containsText);
        if (texts.Count == 0 || words.Count == 0)
        {
            base.ApplyContainsText(query, containsText);
            return;
        }

        BaseCriteria everyWord = Criteria.Empty;
        foreach (var word in words)
        {
            var name = query.AddParam(word).Name;
            BaseCriteria anyField = Criteria.Empty;
            foreach (var field in texts)
                anyField |= new Criteria($"{ArabicSearch.TextFunction}({ToCriteria(field).ToStringIgnoreParams()}) LIKE {ArabicSearch.PatternFunction}({name})");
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
