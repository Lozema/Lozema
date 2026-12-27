using System.Data;
using Lozema.Admin.Host.Services;
using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Sales;

/// <summary>The request of the list, and what its orders are counted by.</summary>
public sealed class OrderPartsRequest : ListRequest
{
    /// <summary>Status, Payment or CustomerName.</summary>
    public string? Field { get; set; }
}

public sealed class OrderGroup
{
    public string? Id { get; set; }
    public int Orders { get; set; }
    public decimal Total { get; set; }
}

public sealed class OrderPartsResponse : ServiceResponse
{
    /// <summary>The largest first.</summary>
    public required IReadOnlyList<OrderGroup> Parts { get; init; }
    /// <summary>How many values there are, also those that are not among the parts.</summary>
    public required int All { get; init; }
}

public sealed class OrderTime
{
    /// <summary>Days of the reader, both included.</summary>
    public DateOnly FirstDay { get; set; }
    public DateOnly LastDay { get; set; }
    public int Orders { get; set; }
    public decimal Total { get; set; }
}

public sealed class OrderTimesResponse : ServiceResponse
{
    /// <summary>In their order, from the first day with an order to the last, also those without orders between them. By day up to a month, by month up to two years, and then by year.</summary>
    public required IReadOnlyList<OrderTime> Times { get; init; }
}

/// <summary>
/// The numbers of the page that analyses orders. The handler of the list builds the query of each, so they count exactly the orders
/// that the list shows for the same filters, with the same rights.
/// </summary>
[Route("Services/Sales/OrderAnalysis/[action]")]
[ConnectionKey(typeof(OrderRow)), ServiceAuthorize(typeof(OrderRow))]
public sealed class OrderAnalysisEndpoint : ServiceEndpoint
{
    private const int MostParts = 5;
    /// <summary>A name from the page never reaches the query.</summary>
    private static readonly string[] Fields = [nameof(OrderRow.Status), nameof(OrderRow.Payment), nameof(OrderRow.CustomerName)];

    [HttpPost, AuthorizeList(typeof(OrderRow))]
    public async Task<OrderPartsResponse> Parts(IDbConnection connection, OrderPartsRequest request, [FromServices] IRequestContext context, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(request);
        var field = Array.Find(Fields, name => name == request.Field) ?? throw new ValidationError("InvalidField", nameof(request.Field), "Field is Status, Payment or CustomerName.");
        var orders = await OrdersAsync(connection, request, context, [field, nameof(OrderRow.Total)], cancellationToken);
        var most = field == nameof(OrderRow.CustomerName) ? $"LIMIT {MostParts}" : "";
        var found = connection.Query<CountedPart>($"""
            SELECT q."{field}" AS "Id", count(*)::int AS "Orders", sum(q."Total") AS "Total", (count(*) OVER ())::int AS "All"
            FROM ({orders}) q GROUP BY q."{field}" ORDER BY 2 DESC, 3 DESC, 1 {most}
            """, orders.Params).ToList();
        return new() { Parts = [.. found.Select(part => new OrderGroup { Id = part.Id, Orders = part.Orders, Total = part.Total })], All = found.FirstOrDefault()?.All ?? 0 };
    }

    /// <remarks>The time zone of the request decides when a day begins.</remarks>
    [HttpPost, AuthorizeList(typeof(OrderRow))]
    public async Task<OrderTimesResponse> Times(IDbConnection connection, ListRequest request, [FromServices] IRequestContext context, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(request);
        var zone = ReaderZone.Of(request.TimeZone);
        var orders = await OrdersAsync(connection, request, context, [nameof(OrderRow.OrderDate), nameof(OrderRow.Total)], cancellationToken);
        orders.AddParam("@readerZone", zone.Id);
        return new()
        {
            Times = [.. connection.Query<OrderTime>($"""
                WITH days AS MATERIALIZED (SELECT (q."OrderDate" AT TIME ZONE @readerZone)::date AS day, count(*) AS orders, sum(q."Total") AS total FROM ({orders}) q GROUP BY 1),
                    span AS (SELECT min(day) AS first, max(day) AS last, CASE WHEN max(day) - min(day) <= 31 THEN 'day' WHEN max(day) - min(day) <= 731 THEN 'month' ELSE 'year' END AS unit FROM days),
                    parts AS (SELECT unit, generate_series(date_trunc(unit, first::timestamp), last::timestamp, ('1 ' || unit)::interval) AS start FROM span WHERE first IS NOT NULL)
                SELECT start::date AS "FirstDay", (start + ('1 ' || unit)::interval - interval '1 day')::date AS "LastDay", COALESCE(sum(orders), 0)::int AS "Orders", COALESCE(sum(total), 0) AS "Total"
                FROM parts LEFT JOIN days ON day >= start AND day < start + ('1 ' || unit)::interval GROUP BY start, unit ORDER BY start
                """, orders.Params)],
        };
    }

    private static Task<SqlQuery> OrdersAsync(IDbConnection connection, ListRequest request, IRequestContext context, string[] columns, CancellationToken cancellationToken) =>
        new OrderListHandler(context).CaptureQueryAsync(connection, new ListRequest
        {
            ContainsText = request.ContainsText,
            EqualityFilter = request.EqualityFilter,
            Criteria = request.Criteria,
            ColumnSelection = ColumnSelection.KeyOnly,
            IncludeColumns = [.. columns],
        }, cancellationToken);

    private sealed class CountedPart
    {
        public string? Id { get; set; }
        public int Orders { get; set; }
        public decimal Total { get; set; }
        public int All { get; set; }
    }
}

/// <summary>The words of the page. It reads them as <c>Site.OrderAnalysis.*</c>.</summary>
[NestedLocalTexts(Prefix = "Site.OrderAnalysis.")]
public static class OrderAnalysisTexts
{
    public static readonly LocalText Title = "تحليل الطلبات";
    public static readonly LocalText Orders = "عدد الطلبات";
    public static readonly LocalText Total = "الإجمالي شامل الضريبة";
    public static readonly LocalText Average = "متوسط الطلب";
    public static readonly LocalText Lines = "بنود الطلبات";
    public static readonly LocalText OverTime = "الطلبات عبر الوقت";
    public static readonly LocalText OverTimeHint = "اضغط على فترة لعرض طلباتها وحدها.";
    public static readonly LocalText Day = "اليوم";
    public static readonly LocalText Month = "الشهر";
    public static readonly LocalText Year = "السنة";
    public static readonly LocalText Summary = "عدد الطلبات: {0}";
    public static readonly LocalText Customers = "العملاء الأكثر طلبًا";
    public static readonly LocalText CustomersHint = "أول {0} من {1}";
    public static readonly LocalText List = "الطلبات: {0}";
    public static readonly LocalText Open = "فتح في القائمة";
    public static readonly LocalText None = "لا توجد طلبات بهذه التصفية.";
    public static readonly LocalText Failed = "تعذر عرض هذا الجزء";
    public static readonly LocalText Again = "إعادة المحاولة";
}
