using System.Globalization;
using System.Net;
using System.Text.Json;
using Lozema.Admin.Sales;
using Xunit;

namespace Lozema.Admin.Tests;

/// <summary>CX-33: the server decides what a person may count and by what, and the values are those of the stored orders.</summary>
public sealed class ReportExplorerTests(AdminServer server)
{
    private const string Explore = "/Reports/Explore";

    [Fact]
    public async Task Only_what_a_person_may_see_is_offered_and_answered()
    {
        using var seller = await server.PersonAsync(OrderPermissions.All);
        using var trader = await server.PersonAsync(OrderPermissions.All, ProductPermissions.View);
        using var buyer = await server.PersonAsync(OrderPermissions.All, ProductPermissions.View, ProductPermissions.Cost);
        using var stranger = await server.PersonAsync();
        Assert.Equal("Orders Total Average", await OfferedAsync(seller));
        Assert.Equal("Orders Total Average Quantity Amount", await OfferedAsync(trader));
        Assert.Equal("Orders Total Average Quantity Amount Cost", await OfferedAsync(buyer));

        Assert.Equal("AccessDenied", await seller.RefusedAsync(Explore, Ask("Quantity", "Month")));
        Assert.Equal("AccessDenied", await trader.RefusedAsync(Explore, Ask("Cost", "Product")));
        Assert.Equal("AccessDenied", await stranger.RefusedAsync(Explore, Ask("Orders", "Month")));
        await buyer.OkAsync(Explore, Ask("Cost", "Product"));

        // An order has several products, so the orders of all products would be more than there are.
        Assert.Equal("InvalidDimension", await buyer.RefusedAsync(Explore, Ask("Orders", "Product")));
        Assert.Equal("InvalidMeasure", await buyer.RefusedAsync(Explore, Ask("count(*)", "Month")));
        Assert.Equal("InvalidDimension", await buyer.RefusedAsync(Explore, Ask("Orders", "CustomerName")));
        Assert.Equal("InvalidSplit", await buyer.RefusedAsync(Explore, Ask("Orders", "Month", "Month")));
    }

    [Fact]
    public async Task The_values_are_those_of_the_orders()
    {
        using var admin = await server.AdministratorAsync();
        // Days that no other test uses. The evening in UTC is the next day in Riyadh.
        await AddAsync("2019-03-01T10:00Z", "done", "card", 100, 2);
        await AddAsync("2019-03-03T21:30Z", "done", "cash", 50, 1);
        await AddAsync("2019-03-04T10:00Z", "confirmed", "cash", 30, 4);
        await AddAsync("2019-03-04T11:00Z", "cancelled", "cash", 1000, 9);
        await AddAsync("2019-03-04T12:00Z", "new", "cash", 1000, 9);

        // The days between have their place, with nothing on them.
        Assert.Equal("2019-03-01=1 2019-03-02=0 2019-03-03=0 2019-03-04=2", await ValuesAsync(admin, "Orders", "Day"));
        Assert.Equal("2019-03-01=100 2019-03-02=? 2019-03-03=? 2019-03-04=40", await ValuesAsync(admin, "Average", "Day"));
        Assert.Equal("card=100 cash=80", await ValuesAsync(admin, "Total", "Payment"));
        Assert.Equal("confirmed/cash=30 done/card=100 done/cash=50", await ValuesAsync(admin, "Total", "Status", "Payment"));
        // Friday and Monday.
        Assert.Equal("1=2 5=1", await ValuesAsync(admin, "Orders", "WeekDay"));
        Assert.Equal("2019-03=7", await ValuesAsync(admin, "Quantity", "Month"));
        // The products of these lines are gone, so nobody knows what they cost.
        Assert.Equal("=?", await ValuesAsync(admin, "Cost", "Product"));
    }

    private static object Ask(string measure, string by, string? split = null) => new { From = "2019-03-01", To = "2019-03-31", TimeZone = "Asia/Riyadh", Measure = measure, By = by, Split = split };

    private static async Task<string> ValuesAsync(Colleague who, string measure, string by, string? split = null) => string.Join(' ', (await who.OkAsync(Explore, Ask(measure, by, split))).GetProperty("Rows").EnumerateArray().Select(row =>
        $"{row.GetProperty("By").GetString()}{(split is null ? "" : "/" + row.GetProperty("Split").GetString())}={(row.TryGetProperty("Value", out var value) && value.ValueKind == JsonValueKind.Number ? value.GetDecimal().ToString("0.##", CultureInfo.InvariantCulture) : "?")}"));

    private static async Task<string> OfferedAsync(Colleague who)
    {
        using var page = await who.GetAsync("/reports");
        Assert.Equal(HttpStatusCode.OK, page.StatusCode);
        var html = await page.Content.ReadAsStringAsync(TestContext.Current.CancellationToken);
        var start = html.IndexOf('>', html.IndexOf("id=\"page-data\"", StringComparison.Ordinal)) + 1;
        using var data = JsonDocument.Parse(html[start..html.IndexOf("</script>", start, StringComparison.Ordinal)]);
        return string.Join(' ', data.RootElement.GetProperty("Measures").EnumerateArray().Select(one => one.GetProperty("Id").GetString()));
    }

    private Task<int> AddAsync(string date, string status, string payment, int total, int quantity) => server.Database.ReadAsync<int>($"""
        WITH made AS (INSERT INTO "Orders" ("CustomerName", "OrderDate", "Status", "Payment", "Total", "InsertDate", "InsertUserId")
            VALUES ('استكشاف', '{date}', '{status}', '{payment}', {total}, now(), 0) RETURNING "OrderId")
        INSERT INTO "OrderLines" ("OrderId", "ProductId", "Quantity", "Price") SELECT "OrderId", NULL, {quantity}, 1 FROM made RETURNING 1
        """);
}
