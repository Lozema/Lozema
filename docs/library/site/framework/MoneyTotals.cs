namespace Shop;

public sealed record Amount(string Currency, decimal? Value);

public static class PurchaseTotals
{
    /// <summary>The sums of all pages. The database does the same with GROUP BY on the currency. `decimal` keeps every fraction exact.</summary>
    public static IReadOnlyList<Amount> ByCurrency(IEnumerable<Amount> amounts) =>
        [.. amounts.Where(one => one.Value is not null)
            .GroupBy(one => one.Currency, StringComparer.Ordinal)
            .Select(group => new Amount(group.Key, group.Sum(one => one.Value)))];
}
