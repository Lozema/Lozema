namespace Shop;

public sealed record NewArrival(string Id, string Name, int Stock);

public static class NewArrivals
{
    /// <summary>A row that people browse holds a dozen items, not all products. The list with pages holds the others.</summary>
    public static IReadOnlyList<NewArrival> Latest(IEnumerable<(NewArrival Product, DateOnly AddedOn)> products, int most = 12) =>
        [.. products.Where(one => one.Product.Stock > 0).OrderByDescending(one => one.AddedOn).ThenBy(one => one.Product.Id, StringComparer.Ordinal).Take(most).Select(one => one.Product)];
}
