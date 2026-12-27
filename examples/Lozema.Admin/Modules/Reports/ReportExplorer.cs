using System.Data;
using Lozema.Admin.Dashboard;
using Lozema.Admin.Host.Services;
using Lozema.Admin.Sales;

namespace Lozema.Admin.Reports;

public sealed class ExploreRequest : ServiceRequest
{
    /// <summary>The same days and orders as in the other reports.</summary>
    public DateOnly? From { get; set; }
    public DateOnly? To { get; set; }
    public string? TimeZone { get; set; }
    public bool WithCancelled { get; set; }
    /// <summary>One of <see cref="ReportExplorer.Measures"/>.</summary>
    public string? Measure { get; set; }
    /// <summary>One of <see cref="ReportExplorer.Dimensions"/>.</summary>
    public string? By { get; set; }
    /// <summary>Divides each value once more.</summary>
    public string? Split { get; set; }
}

public sealed class ExploreRow
{
    public string By { get; set; } = "";
    public string? Split { get; set; }
    /// <summary>Null where it is not known, such as the cost of goods of which one has no cost.</summary>
    public decimal? Value { get; set; }
}

public sealed class ExploreResponse : ServiceResponse
{
    public required IReadOnlyList<ExploreRow> Rows { get; init; }
    /// <summary>What people read for the values of categories and products, by dimension.</summary>
    public required IReadOnlyDictionary<string, Dictionary<string, string>> Names { get; init; }
}

/// <summary>A value that the page may offer. The list that a person gets holds only those of their rights.</summary>
/// <param name="Adds">Whether the values of the parts make the value of the whole. An average does not.</param>
/// <param name="By">The dimensions that it can be divided by. An order has several products, so orders are not counted by product: the parts would be more than the whole.</param>
public sealed record ReportMeasure(string Id, string Title, bool Adds, IReadOnlyList<string> By);
/// <param name="Type"><c>time</c>, <c>order</c> or <c>names</c>, as in the page.</param>
public sealed record ReportDimension(string Id, string Title, string Type);

/// <summary>CX-33. What people can count and by what, and the question to the database. Names from the page never reach it: they only choose from the lists here.</summary>
public sealed class ReportExplorer(OrderAccess access, IPermissionService permissions, ITextLocalizer texts)
{
    private const string OfProducts = OrderPermissions.View + "&" + ProductPermissions.View;
    private static readonly string[] OfOrder = ["Month", "Day", "WeekDay", "Status", "Payment"];
    private static readonly string[] OfLine = [.. OfOrder, "Category", "Product"];

    private sealed record Measured(string Id, LocalText Title, string Right, bool Adds, bool IsOfLines, string Sql);
    private static readonly Measured[] AllMeasures =
    [
        new("Orders", ReportTexts.OrderCount, OrderPermissions.View, true, false, "count(*)"),
        new("Total", ReportTexts.Total, OrderPermissions.View, true, false, """sum(o."Total")"""),
        new("Average", ReportTexts.Average, OrderPermissions.View, false, false, """round(avg(o."Total"), 2)"""),
        new("Quantity", ReportTexts.Quantity, OfProducts, true, true, """sum(l."Quantity")"""),
        new("Amount", ReportTexts.Amount, OfProducts, true, true, """sum(l."Quantity" * l."Price" - l."Discount")"""),
        // The cost of a line is not stored, so this is what the goods cost today. One that has no cost leaves the sum open.
        new("Cost", ReportTexts.CostToday, OfProducts + "&" + ProductPermissions.Cost, true, true, """CASE WHEN bool_and(p."Cost" IS NOT NULL) THEN sum(l."Quantity" * p."Cost") END"""),
    ];

    private sealed record Dimension(string Id, LocalText Title, string Type, string Sql);
    private static readonly Dimension[] AllDimensions =
    [
        new("Month", ReportTexts.Month, "time", """to_char(o."OrderDate" AT TIME ZONE @zone, 'YYYY-MM')"""),
        new("Day", ReportTexts.Day, "time", """to_char(o."OrderDate" AT TIME ZONE @zone, 'YYYY-MM-DD')"""),
        new("WeekDay", ReportTexts.WeekDay, "order", """extract(dow FROM o."OrderDate" AT TIME ZONE @zone)::int::text"""),
        new("Status", ReportTexts.Status, "names", """o."Status" """),
        new("Payment", ReportTexts.Payment, "names", """o."Payment" """),
        new("Category", ReportTexts.Category, "names", """COALESCE(p."CategoryId"::text, '')"""),
        new("Product", ReportTexts.Product, "names", """COALESCE(p."ProductId"::text, '')"""),
    ];

    /// <summary>What this person may count.</summary>
    public IReadOnlyList<ReportMeasure> Measures => [.. AllMeasures.Where(one => permissions.HasPermission(one.Right)).Select(one => new ReportMeasure(one.Id, one.Title.ToString(texts), one.Adds, one.IsOfLines ? OfLine : OfOrder))];
    public IReadOnlyList<ReportDimension> Dimensions => [.. AllDimensions.Select(one => new ReportDimension(one.Id, one.Title.ToString(texts), one.Type))];

    public ExploreResponse Answer(IDbConnection connection, ExploreRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        var measure = Array.Find(AllMeasures, one => one.Id == request.Measure) ?? throw new ValidationError("InvalidMeasure", nameof(request.Measure), "Measure is not one of the list.");
        permissions.ValidatePermission(measure.Right, texts);
        var by = Of(request.By, measure, nameof(request.By));
        var split = request.Split is null ? null : Of(request.Split, measure, nameof(request.Split));
        if (split == by)
            throw new ValidationError("InvalidSplit", nameof(request.Split), "By and Split are two dimensions.");
        var parameters = ReportEndpoint.ParametersOf(request.From, request.To, request.TimeZone, request.WithCancelled);
        var lines = measure.IsOfLines ? """ JOIN "OrderLines" l ON l."OrderId" = o."OrderId" LEFT JOIN "Products" p ON p."ProductId" = l."ProductId" """ : "";
        var rows = connection.Query<ExploreRow>($"""
            SELECT {by.Sql} AS "By", {split?.Sql ?? "NULL"} AS "Split", ({measure.Sql})::numeric AS "Value"
            FROM "Orders" o{lines} WHERE {ReportEndpoint.Counted} AND {access.Sees("o")} GROUP BY 1, 2 ORDER BY 1, 2 LIMIT @most
            """, parameters).ToList();
        ReportEndpoint.RefuseTooMany(rows.Count, texts);
        return new() { Rows = by.Type == "time" ? WithEvery(rows, by.Id == "Day", measure.Adds) : rows, Names = NamesOf(connection, rows, by, split) };
    }

    private static Dimension Of(string? id, Measured measure, string argument) =>
        (measure.IsOfLines ? OfLine : OfOrder).Contains(id) ? Array.Find(AllDimensions, one => one.Id == id)!
            : throw new ValidationError("InvalidDimension", argument, "The measure cannot be divided by this.");

    /// <summary>Also the days and months without orders between the first and the last, or a line would join two that are far apart.</summary>
    private static List<ExploreRow> WithEvery(List<ExploreRow> rows, bool byDay, bool adds)
    {
        if (rows.Count == 0)
            return rows;
        var known = rows.ToLookup(row => row.By, StringComparer.Ordinal);
        var format = byDay ? "yyyy-MM-dd" : "yyyy-MM";
        DateOnly DayOf(string value) => DateOnly.ParseExact(byDay ? value : value + "-01", "yyyy-MM-dd", CultureInfo.InvariantCulture);
        var all = new List<ExploreRow>();
        for (var (day, last) = (DayOf(rows[0].By), DayOf(rows[^1].By)); day <= last; day = byDay ? day.AddDays(1) : day.AddMonths(1))
        {
            var name = day.ToString(format, CultureInfo.InvariantCulture);
            if (known.Contains(name))
                all.AddRange(known[name]);
            else
                all.Add(new() { By = name, Split = rows[0].Split, Value = adds ? 0 : null });
        }
        return all;
    }

    private Dictionary<string, Dictionary<string, string>> NamesOf(IDbConnection connection, List<ExploreRow> rows, Dimension by, Dimension? split)
    {
        var names = new Dictionary<string, Dictionary<string, string>>(StringComparer.Ordinal);
        foreach (var (id, values) in new[] { (by.Id, rows.Select(row => row.By)), (split?.Id, rows.Select(row => row.Split ?? "")) })
        {
            if (id is not ("Category" or "Product"))
                continue;
            var (table, key) = id == "Category" ? ("Categories", "CategoryId") : ("Products", "ProductId");
            var name = CultureInfo.CurrentUICulture.TwoLetterISOLanguageName == "en" ? """COALESCE("EnglishName", "ArabicName")""" : "\"ArabicName\"";
            var ids = values.Where(value => value.Length > 0).Distinct().Select(value => int.Parse(value, CultureInfo.InvariantCulture)).ToArray();
            names[id] = connection.Query<(int Id, string Name)>($"""SELECT "{key}", {name} FROM "{table}" WHERE "{key}" = ANY(@ids)""", new { ids }).ToDictionary(one => one.Id.ToString(CultureInfo.InvariantCulture), one => one.Name);
            names[id][""] = ReportTexts.Deleted.ToString(texts);
        }
        return names;
    }
}
