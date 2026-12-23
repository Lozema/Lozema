using System.Data;
using System.Globalization;
using Lozema.Admin.Sales;

namespace Lozema.Admin.Dashboard;

public sealed class FiguresRequest : ServiceRequest
{
    /// <summary>7, 30, 90 or 365.</summary>
    public int Days { get; set; } = 30;

    /// <summary>Where the reader is, such as Asia/Riyadh. It decides when a day begins.</summary>
    public string? TimeZone { get; set; }
}

public sealed class SalesFigures
{
    public required int Orders { get; init; }
    /// <summary>With tax.</summary>
    public required decimal Total { get; init; }
    public decimal Average => Orders == 0 ? 0 : decimal.Round(Total / Orders, 2, MidpointRounding.AwayFromZero);
}

public sealed class SalesPoint
{
    /// <summary>Days of the reader, both included.</summary>
    public required DateOnly FirstDay { get; init; }
    public required DateOnly LastDay { get; init; }
    public required int Orders { get; init; }
    public required decimal Total { get; init; }
}

public sealed class SalesResponse : ServiceResponse
{
    /// <summary>The two moments that hold the period, to open the list of orders with: from Start, and before End.</summary>
    public required DateTime Start { get; init; }
    public required DateTime End { get; init; }
    public required SalesFigures Current { get; init; }
    public required SalesFigures Previous { get; init; }
    public required IReadOnlyList<SalesPoint> Points { get; init; }
    public required IReadOnlyList<SalesPoint> PreviousPoints { get; init; }
}

public sealed class CategorySales
{
    public int CategoryId { get; set; }
    public string? ArabicName { get; set; }
    public string? EnglishName { get; set; }
    /// <summary>Before tax, because the tax belongs to the order and not to its lines.</summary>
    public decimal Total { get; set; }
}

public sealed class TopCategoriesResponse : ServiceResponse
{
    public required IReadOnlyList<CategorySales> Categories { get; init; }
}

public sealed class RestockResponse : ServiceResponse
{
    public required int Products { get; init; }
}

/// <summary>WF-1. Every figure is read from the stored orders and products at that moment. A cancelled order is no sale.</summary>
public sealed class DashboardFigures(TimeProvider clock)
{
    private const int MostCategories = 6;

    public SalesResponse Sales(IDbConnection connection, FiguresRequest request)
    {
        var period = Period(request);
        // The parts of both periods lie in order in time. For a year there is a gap between the two, which is a part nobody reads.
        var parts = period.Previous.Concat(period.Current).ToList();
        var limits = parts.SelectMany(part => new[] { part.Start, part.End }).Distinct().Order().ToList();
        var found = connection.Query<Slot>("""
            SELECT width_bucket("OrderDate", string_to_array(@limits, ',')::timestamptz[]) AS "Part", count(*)::int AS "Orders", sum("Total") AS "Total"
            FROM "Orders" WHERE "OrderDate" >= @start AND "OrderDate" < @end AND "Status" <> @cancelled GROUP BY 1
            """, new
        {
            limits = string.Join(',', limits.Select(limit => limit.ToString("yyyy-MM-dd'T'HH:mm:ss'Z'", CultureInfo.InvariantCulture))),
            start = limits[0],
            end = limits[^1],
            cancelled = OrderStatus.Cancelled,
        }).ToDictionary(slot => slot.Part);

        var previous = Points(period.Previous);
        var current = Points(period.Current);
        return new()
        {
            Start = period.Current[0].Start,
            End = period.Current[^1].End,
            Current = Sum(current),
            Previous = Sum(previous),
            Points = current,
            PreviousPoints = previous,
        };

        List<SalesPoint> Points(IReadOnlyList<PeriodPart> of) => [.. of.Select(part =>
        {
            var slot = found.GetValueOrDefault(limits.IndexOf(part.Start) + 1);
            return new SalesPoint { FirstDay = part.FirstDay, LastDay = part.LastDay, Orders = slot?.Orders ?? 0, Total = slot?.Total ?? 0 };
        })];
        static SalesFigures Sum(List<SalesPoint> points) => new() { Orders = points.Sum(point => point.Orders), Total = points.Sum(point => point.Total) };
    }

    /// <summary>A line whose product was deleted has no category any more and is left out.</summary>
    public TopCategoriesResponse TopCategories(IDbConnection connection, FiguresRequest request)
    {
        var period = Period(request).Current;
        return new()
        {
            Categories = [.. connection.Query<CategorySales>("""
                SELECT c."CategoryId", c."ArabicName", c."EnglishName", sum(l."Quantity" * l."Price") AS "Total"
                FROM "Orders" o JOIN "OrderLines" l ON l."OrderId" = o."OrderId" JOIN "Products" p ON p."ProductId" = l."ProductId"
                    JOIN "Categories" c ON c."CategoryId" = p."CategoryId"
                WHERE o."OrderDate" >= @start AND o."OrderDate" < @end AND o."Status" <> @cancelled
                GROUP BY c."CategoryId" HAVING sum(l."Quantity" * l."Price") > 0 ORDER BY "Total" DESC, c."CategoryId" LIMIT @most
                """, new { start = period[0].Start, end = period[^1].End, cancelled = OrderStatus.Cancelled, most = MostCategories })],
        };
    }

    /// <summary>On sale, and out of stock or below the limit: the list of products with Status "active" and StockState "low" and "out".</summary>
    public static RestockResponse Restock(IDbConnection connection)
    {
        var fields = ProductRow.Fields;
        return new()
        {
            Products = connection.Count<ProductRow>(fields.Status == ProductStatus.Active
                & new Criteria(fields.StockState).In(StockStates.Low, StockStates.Out)),
        };
    }

    private FigurePeriod Period(FiguresRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        if (!FigurePeriod.Lengths.Contains(request.Days))
            throw new ValidationError("InvalidPeriod", nameof(request.Days), "Days is 7, 30, 90 or 365.");
        if (request.TimeZone is not { Length: > 0 and < 100 } name || !TimeZoneInfo.TryFindSystemTimeZoneById(name, out var zone))
            throw new ValidationError("InvalidTimeZone", nameof(request.TimeZone), "TimeZone is a name such as Asia/Riyadh.");
        return new(request.Days, DateOnly.FromDateTime(TimeZoneInfo.ConvertTime(clock.GetUtcNow(), zone).DateTime), zone);
    }

    private sealed class Slot
    {
        public int Part { get; set; }
        public int Orders { get; set; }
        public decimal Total { get; set; }
    }
}
