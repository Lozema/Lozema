using System.Data;
using Serenity;
using Serenity.Abstractions;
using Serenity.Data;
using Serenity.Services;

namespace Shop;

public sealed record Measure(string Id, string Title, bool Adds);
public sealed class ExploreRequest : ServiceRequest
{
    public string? Measure { get; set; }
    public string? By { get; set; }
}
public sealed class ExploreRow
{
    public string By { get; set; } = "";
    public decimal? Value { get; set; }
}

/// <summary>The server decides what a person may count. The page gets <see cref="For"/> for <c>measures</c>, and each question is checked again. A name from the page only chooses from these lists and never reaches the query.</summary>
public sealed class OrderExplorer(IPermissionService permissions, ITextLocalizer texts)
{
    private static readonly (string Id, string Title, bool Adds, string Right, string Sql)[] All =
    [
        ("Orders", "Number of orders", true, "Orders:View", "count(*)"),
        ("Average", "Average order", false, "Orders:View", "avg(\"Total\")"),
        ("Profit", "Profit", true, "Orders:Profit", "sum(\"Total\" - \"Cost\")"),
    ];
    private static readonly Dictionary<string, string> Dimensions = new(StringComparer.Ordinal)
    {
        ["Month"] = "to_char(\"OrderDate\", 'YYYY-MM')",
        ["City"] = "\"City\"",
    };

    public IEnumerable<Measure> For() => All.Where(one => permissions.HasPermission(one.Right)).Select(one => new Measure(one.Id, one.Title, one.Adds));

    public IEnumerable<ExploreRow> Answer(IDbConnection connection, ExploreRequest request)
    {
        var measure = Array.Find(All, one => one.Id == request.Measure);
        if (measure.Id is null || request.By is null || !Dimensions.TryGetValue(request.By, out var by))
            throw new ValidationError("InvalidQuestion", "This cannot be counted.");
        permissions.ValidatePermission(measure.Right, texts);
        return connection.Query<ExploreRow>($"SELECT {by} AS \"By\", {measure.Sql} AS \"Value\" FROM \"Orders\" GROUP BY 1 ORDER BY 1");
    }
}
