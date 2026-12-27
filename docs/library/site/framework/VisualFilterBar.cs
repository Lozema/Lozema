using System.Data;
using Serenity.Data;
using Serenity.Services;

namespace Shop;

/// <summary>What a chart asks: the search and the conditions that `conditionChart` puts into <c>ask</c>, and the field of the chart.</summary>
public sealed class CountByRequest : ListRequest
{
    public string? Field { get; set; }
}

public sealed class FilterPart
{
    public string? Id { get; set; }
    public int Value { get; set; }
}

public static class OrderCounts
{
    /// <summary>The fields that have a chart. A name from the page never reaches the query.</summary>
    private static readonly string[] Charts = ["Status", "City", "OrderDate"];

    /// <summary>The largest values of one field. The handler of the list builds the query, so the numbers hold the same orders as the list, with the same rights.</summary>
    /// <param name="list">Such as <c>new OrderListHandler(context)</c>.</param>
    public static IReadOnlyList<FilterPart> By(IListQueryCapture list, IDbConnection connection, CountByRequest request)
    {
        ArgumentNullException.ThrowIfNull(list);
        ArgumentNullException.ThrowIfNull(request);
        var field = Charts.FirstOrDefault(name => name == request.Field) ?? throw new ValidationError("Field", "This field has no chart.");
        var orders = list.CaptureQuery(connection, new ListRequest { Criteria = request.Criteria, ContainsText = request.ContainsText, IncludeColumns = [field] });
        // Days stand in their order, and names with the largest first.
        var order = field == "OrderDate" ? "1" : "2 DESC, 1";
        return [.. connection.Query<FilterPart>($"""SELECT q."{field}"::text AS "Id", count(*)::int AS "Value" FROM ({orders}) q WHERE q."{field}" IS NOT NULL GROUP BY q."{field}" ORDER BY {order} LIMIT 5""", orders.Params)];
    }
}
