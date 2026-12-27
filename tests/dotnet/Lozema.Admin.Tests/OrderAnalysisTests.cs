using System.Globalization;
using System.Net;
using System.Text.Json;
using Lozema.Admin.Sales;
using Xunit;
using static Lozema.Admin.Tests.Together;

namespace Lozema.Admin.Tests;

/// <summary>CX-32: every number of the page that analyses orders is the number of orders that the list shows for the same filters.</summary>
public sealed class OrderAnalysisTests(AdminServer server)
{
    [Fact]
    public async Task Each_number_counts_the_orders_of_the_list()
    {
        using var admin = await server.AdministratorAsync();
        var name = Unique("تحليل");
        await AddAsync(name + " أ", "2026-03-01T10:00Z", "new", "cash", 10);
        await AddAsync(name + " أ", "2026-03-02T21:30Z", "done", "card", 20);
        await AddAsync(name + " ب", "2026-03-04T10:00Z", "done", "card", 40);

        foreach (var (field, column) in new[] { ("Status", "Status"), ("Payment", "Payment"), ("CustomerName", "CustomerName") })
        {
            var parts = await PartsAsync(admin, new { Field = field, ContainsText = name });
            Assert.Equal(3, parts.Sum(part => part.Orders));
            Assert.Equal(70, parts.Sum(part => part.Total));
            foreach (var part in parts)
                Assert.Equal(part.Orders, await CountAsync(admin, new { ContainsText = name, EqualityFilter = new Dictionary<string, string> { [column] = part.Id } }));
        }
        // The most orders first, and only those that the other filters leave.
        Assert.Equal([(name + " أ", 2, 30m), (name + " ب", 1, 40m)], await PartsAsync(admin, new { Field = "CustomerName", ContainsText = name }));
        Assert.Equal([("card", 2, 60m)], await PartsAsync(admin, new { Field = "Payment", ContainsText = name, EqualityFilter = new { Status = "done" } }));
        Assert.Equal(3, (await admin.OkAsync("Sales/Order/Sum", new { ContainsText = name })).GetProperty("Orders").GetInt32());

        // The evening in UTC is the next day in Riyadh, and a day without orders has its place.
        Assert.Equal(["2026-03-01 2026-03-01 1", "2026-03-02 2026-03-02 0", "2026-03-03 2026-03-03 1", "2026-03-04 2026-03-04 1"], await TimesAsync(admin, name, "Asia/Riyadh"));
        Assert.Equal(["2026-03-01 2026-03-01 1", "2026-03-02 2026-03-02 1", "2026-03-03 2026-03-03 0", "2026-03-04 2026-03-04 1"], await TimesAsync(admin, name, "UTC"));
        await AddAsync(name, "2026-05-10T10:00Z", "new", "cash", 1);
        Assert.Equal(["2026-03-01 2026-03-31 3", "2026-04-01 2026-04-30 0", "2026-05-01 2026-05-31 1"], await TimesAsync(admin, name, "Asia/Riyadh"));
        await AddAsync(name, "2023-12-31T22:00Z", "new", "cash", 1);
        Assert.Equal(["2024-01-01 2024-12-31 1", "2025-01-01 2025-12-31 0", "2026-01-01 2026-12-31 4"], await TimesAsync(admin, name, "Asia/Riyadh"));
        Assert.Empty(await TimesAsync(admin, Unique("لا أحد"), "UTC"));
    }

    [Fact]
    public async Task Nobody_counts_orders_that_they_may_not_see()
    {
        using var admin = await server.AdministratorAsync();
        using var clerk = await server.PersonAsync(OrderPermissions.Edit);
        using var stranger = await server.PersonAsync();
        var name = Unique("تحليل");
        await AddAsync(name, "2026-03-01T10:00Z", "new", "cash", 10);
        Assert.Single(await PartsAsync(admin, new { Field = "Status", ContainsText = name }));
        Assert.Empty(await PartsAsync(clerk, new { Field = "Status", ContainsText = name }));
        Assert.Empty(await TimesAsync(clerk, name, "UTC"));
        Assert.Equal("AccessDenied", await stranger.RefusedAsync("Sales/OrderAnalysis/Parts", new { Field = "Status" }));
        Assert.Equal("AccessDenied", await stranger.RefusedAsync("Sales/OrderAnalysis/Times", new { TimeZone = "UTC" }));
        foreach (var (who, isOpen) in new[] { (clerk, true), (stranger, false) })
            using (var page = await who.GetAsync("/orders/analysis"))
                Assert.Equal(isOpen, page.StatusCode == HttpStatusCode.OK);

        // A name from the page never reaches the query.
        Assert.Equal("InvalidField", await admin.RefusedAsync("Sales/OrderAnalysis/Parts", new { Field = "CustomerEmail" }));
        Assert.Equal("InvalidField", await admin.RefusedAsync("Sales/OrderAnalysis/Parts", new { }));
        Assert.Equal("InvalidTimeZone", await admin.RefusedAsync("Sales/OrderAnalysis/Times", new { TimeZone = "x'; --" }));
    }

    private Task<int> AddAsync(string customer, string date, string status, string payment, int total) => server.Database.ReadAsync<int>($"""
        INSERT INTO "Orders" ("CustomerName", "OrderDate", "Status", "Payment", "Total", "InsertDate", "InsertUserId")
        VALUES ('{customer}', '{date}', '{status}', '{payment}', {total}, now(), 0) RETURNING "OrderId"
        """);

    private static async Task<List<(string Id, int Orders, decimal Total)>> PartsAsync(Colleague who, object request) =>
        [.. (await who.OkAsync("Sales/OrderAnalysis/Parts", request)).List("Parts").Select(part => (part.GetProperty("Id").GetString()!, part.Number("Orders"), part.GetProperty("Total").GetDecimal()))];

    private static async Task<List<string>> TimesAsync(Colleague who, string name, string zone) =>
        [.. (await who.OkAsync("Sales/OrderAnalysis/Times", new { ContainsText = name, TimeZone = zone })).List("Times")
            .Select(time => string.Create(CultureInfo.InvariantCulture, $"{time.GetProperty("FirstDay").GetString()![..10]} {time.GetProperty("LastDay").GetString()![..10]} {time.Number("Orders")}"))];

    private static async Task<int> CountAsync(Colleague who, object request) => (await who.OkAsync("Sales/Order/List", request)).Number("TotalCount");
}
