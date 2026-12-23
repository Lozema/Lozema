using System.Collections.Concurrent;
using System.Diagnostics;
using System.Globalization;
using System.Net;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;
using Xunit;

namespace Lozema.Admin.Tests;

/// <summary>Alone, because other tests at the same time would be measured too.</summary>
[CollectionDefinition(nameof(QuerySpeedTests), DisableParallelization = true)]
public sealed class Alone;

/// <summary>
/// The limit of the quality plan for the lists: at 200,000 rows the queries of a request take at most 100 ms, for 95 of 100 requests.
/// The rows are invented by the database itself, in a database of its own.
/// </summary>
[Collection(nameof(QuerySpeedTests))]
public sealed class QuerySpeedTests(ITestOutputHelper output)
{
    private const int Limit = 100;
    private const int Rounds = 7;

    private const string Fill = """
        INSERT INTO "Categories" ("ArabicName", "EnglishName", "InsertDate", "InsertUserId") SELECT 'فئة السرعة ' || i, 'Speed category ' || i, now(), 1 FROM generate_series(1, 40) i;
        INSERT INTO "Products" ("Code", "ArabicName", "EnglishName", "CategoryId", "Status", "Price", "LowStockLimit", "InsertDate", "InsertUserId")
          SELECT 'SP-' || (100000 + i), (ARRAY['كرسي','طاولة','مصباح','خزانة','سجادة','مرآة','ساعة','وسادة'])[1 + i % 8] || ' ' || (ARRAY['خشبي','معدني','أزرق','مكتبي','إيطالي'])[1 + i % 5] || ' ' || i,
            (ARRAY['Chair','Table','Lamp','Cabinet','Carpet','Mirror','Clock','Pillow'])[1 + i % 8] || ' ' || i, (SELECT min("CategoryId") FROM "Categories" WHERE "EnglishName" LIKE 'Speed%') + i % 40,
            (ARRAY['active','active','active','draft','stopped'])[1 + i % 5], 1 + i % 5000, 5, now() - i * interval '3 minutes', 1 FROM generate_series(1, 200000) i;
        INSERT INTO "WarehouseStock" ("ProductId", "WarehouseId", "OnHand", "Reserved") SELECT "ProductId", (SELECT min("WarehouseId") FROM "Warehouses"), "ProductId" % 90, least("ProductId" % 90, "ProductId" % 4) FROM "Products" ON CONFLICT DO NOTHING;
        INSERT INTO "Orders" ("CustomerName", "OrderDate", "Status", "Payment", "Total", "InsertDate", "InsertUserId")
          SELECT (ARRAY['شركة النور','مؤسسة الأمل','مركز المدى','سامي الحداد','أحمد القحطاني','Al Noor Trading','ليلى إبراهيم'])[1 + i % 7] || ' ' || i % 9000, now() - i * interval '4 minutes',
            (ARRAY['new','confirmed','packing','shipped','done','done','done','done','cancelled'])[1 + i % 9], (ARRAY['card','transfer','cash'])[1 + i % 3], 10 + i % 9000, now(), 1 FROM generate_series(1, 200000) i;
        INSERT INTO "OrderLines" ("OrderId", "ProductId", "Quantity", "Price") SELECT o."OrderId", p.low + (o."OrderId" * n * 37) % 200000, 1 + n, 10
          FROM "Orders" o CROSS JOIN generate_series(1, 2) n CROSS JOIN (SELECT min("ProductId") AS low FROM "Products" WHERE "Code" LIKE 'SP-%') p;
        INSERT INTO "Users" ("Username", "NormalizedUsername", "DisplayName", "Email", "NormalizedEmail", "Source", "PasswordHash", "PasswordSalt", "IsActive", "InsertDate", "InsertUserId")
          SELECT 'speed-' || i, 'SPEED-' || i, (ARRAY['أحمد','إيمان','سارة','خالد','Omar'])[1 + i % 5] || ' ' || i, 'speed-' || i || '@example.com', 'SPEED-' || i || '@EXAMPLE.COM', 'site', '', '', (i % 10 > 0)::int, now(), 1 FROM generate_series(1, 200000) i;
        INSERT INTO "UserRoles" ("UserId", "RoleId") SELECT "UserId", (SELECT min("RoleId") FROM "Roles") FROM "Users" WHERE "Username" LIKE 'speed-%' AND "UserId" % 5 = 0;
        INSERT INTO "AuditEntries" ("Time", "UserId", "Username", "Action", "RecordType", "RecordId", "RecordName", "Changes")
          SELECT now() - i * interval '2 minutes', 1, 'speed-' || i % 300, (ARRAY['Insert','Update','Update','Delete'])[1 + i % 4], (ARRAY['Sales.Product','Sales.Order','Administration.User'])[1 + i % 3], i::text, 'سجل ' || i,
            jsonb_build_array(jsonb_build_object('Field', 'Price', 'Type', 'number', 'Old', i, 'New', i + 1)) FROM generate_series(1, 200000) i;
        INSERT INTO "StockMovements" ("Time", "Kind", "ProductId", "ProductCode", "ProductName", "WarehouseId", "OnHandChange", "ReservedChange", "OnHandAfter", "ReservedAfter", "UserId", "Username")
          SELECT now() - i * interval '2 minutes', (ARRAY['receipt','count','transfer'])[1 + i % 3], p."ProductId", p."Code", p."ArabicName", (SELECT min("WarehouseId") FROM "Warehouses"), 1, 0, 1, 0, 1, 'speed-' || i % 300
          FROM generate_series(1, 200000) i JOIN "Products" p ON p."Code" = 'SP-' || (100000 + i);
        """;

    /// <summary>What the pages ask: opening, sorting, a far page, words, filters and conditions.</summary>
    private static readonly (string Service, string Request)[] Requests =
    [
        ("Sales/Order/List", """{"Take":100,"Sort":["OrderDate DESC"]}"""),
        ("Sales/Order/List", """{"Take":100}"""),
        ("Sales/Order/List", """{"Take":100,"Skip":100000,"Sort":["OrderDate DESC"]}"""),
        ("Sales/Order/List", """{"Take":100,"Sort":["CustomerName"]}"""),
        ("Sales/Order/List", """{"Take":100,"Sort":["Total DESC"]}"""),
        ("Sales/Order/List", """{"Take":100,"Sort":["Status"]}"""),
        ("Sales/Order/List", """{"Take":100,"Sort":["LineCount DESC"]}"""),
        ("Sales/Order/List", """{"Take":100,"ContainsText":"احمد القحطاني","Sort":["OrderDate DESC"]}"""),
        ("Sales/Order/List", """{"Take":100,"ContainsText":"نور 77","Sort":["OrderDate DESC"]}"""),
        ("Sales/Order/List", """{"Take":100,"EqualityFilter":{"Status":"packing"},"Sort":["OrderDate DESC"]}"""),
        ("Sales/Order/List", """{"Take":100,"Criteria":[["Total"],">",8000],"Sort":["OrderDate DESC"]}"""),
        ("Sales/Order/Sum", "{}"),
        ("Sales/Order/CountByStatus", "{}"),
        ("Sales/Product/List", """{"Take":100}"""),
        ("Sales/Product/List", """{"Take":100,"Sort":["ArabicName"]}"""),
        ("Sales/Product/List", """{"Take":100,"Sort":["Code"]}"""),
        ("Sales/Product/List", """{"Take":100,"Sort":["Price DESC"]}"""),
        ("Sales/Product/List", """{"Take":100,"Sort":["LastChanged DESC"]}"""),
        ("Sales/Product/List", """{"Take":100,"Sort":["Available"]}"""),
        ("Sales/Product/List", """{"Take":100,"Skip":100000,"Sort":["ArabicName"]}"""),
        ("Sales/Product/List", """{"Take":100,"ContainsText":"كرسي ازرق"}"""),
        ("Sales/Product/List", """{"Take":100,"ContainsText":"SP-1234"}"""),
        ("Sales/Product/List", """{"Take":100,"EqualityFilter":{"StockState":"low"}}"""),
        ("Sales/Product/List", """{"Take":100,"EqualityFilter":{"Status":"draft"}}"""),
        ("Administration/User/List", """{"Take":100}"""),
        ("Administration/User/List", """{"Take":100,"Sort":["DisplayName"]}"""),
        ("Administration/User/List", """{"Take":100,"Sort":["LastSignIn DESC"]}"""),
        ("Administration/User/List", """{"Take":100,"Sort":["RoleNames"]}"""),
        ("Administration/User/List", """{"Take":100,"ContainsText":"ايمان 12"}"""),
        ("Administration/User/List", """{"Take":100,"EqualityFilter":{"IsActive":0},"Sort":["DisplayName"]}"""),
        ("Audit/AuditEntry/List", """{"Take":100}"""),
        ("Audit/AuditEntry/List", """{"Take":100,"Skip":100000}"""),
        ("Audit/AuditEntry/List", """{"Take":100,"ContainsText":"سجل 1999"}"""),
        ("Audit/AuditEntry/List", """{"Take":100,"EqualityFilter":{"RecordType":"Sales.Order"}}"""),
        ("Audit/AuditEntry/List", """{"Take":100,"EqualityFilter":{"Action":"Delete"}}"""),
        ("Inventory/StockMovement/List", """{"Take":100}"""),
        ("Inventory/StockMovement/List", """{"Take":100,"Skip":100000}"""),
        ("Inventory/StockMovement/List", """{"Take":100,"ContainsText":"مصباح"}"""),
        ("Inventory/StockMovement/List", """{"Take":100,"EqualityFilter":{"Kind":"count"}}"""),
    ];

    [Fact]
    public async Task The_lists_answer_in_100_milliseconds_among_200000_rows()
    {
        var cancel = TestContext.Current.CancellationToken;
        await using var database = await TestDatabase.CreateAsync();
        await using var factory = AdminServer.For(database.ConnectionString, migrate: true);
        factory.Services.GetRequiredService<Host.Identity.FirstAdministrator>().Create(AdminServer.Administrator, AdminServer.Password);
        await using (var connection = new NpgsqlConnection(database.ConnectionString))
        {
            await connection.OpenAsync(cancel);
            await using var fill = new NpgsqlCommand(Fill, connection) { CommandTimeout = 600 };
            await fill.ExecuteNonQueryAsync(cancel);
            await using var tidy = new NpgsqlCommand("VACUUM ANALYZE", connection) { CommandTimeout = 600 };
            await tidy.ExecuteNonQueryAsync(cancel);
        }
        using var browser = factory.CreateClient(new() { BaseAddress = new Uri("https://localhost"), AllowAutoRedirect = false });
        using (var signedIn = await AdminServer.SignInAsync(browser, AdminServer.Administrator, AdminServer.Password))
            Assert.Equal(HttpStatusCode.Redirect, signedIn.StatusCode);

        var queries = new ConcurrentQueue<Activity>();
        using var listener = new ActivityListener
        {
            ShouldListenTo = source => source.Name == "Npgsql",
            Sample = (ref _) => ActivitySamplingResult.AllData,
            ActivityStopped = queries.Enqueue,
        };
        ActivitySource.AddActivityListener(listener);
        var all = new List<double>();
        foreach (var (service, request) in Requests)
        {
            var times = new List<double>();
            for (var round = 0; round < Rounds; round++)
            {
                queries.Clear();
                using var answer = await AdminServer.CallAsync(browser, "/Services/" + service, request);
                Assert.True(answer.StatusCode == HttpStatusCode.OK, $"{service} {request}: {await answer.Content.ReadAsStringAsync(cancel)}");
                times.Add(queries.Sum(query => query.Duration.TotalMilliseconds));
            }
            all.AddRange(times);
            output.WriteLine(string.Create(CultureInfo.InvariantCulture, $"{times.Order().ElementAt(Rounds / 2),7:0.0} ms  {service} {request}"));
        }
        var most = all.Order().ElementAt((int)Math.Ceiling(all.Count * 0.95) - 1);
        output.WriteLine(string.Create(CultureInfo.InvariantCulture, $"95 of 100 requests: at most {most:0.0} ms"));
        Assert.True(most <= Limit, string.Create(CultureInfo.InvariantCulture, $"95 of 100 requests take up to {most:0} ms"));
    }
}
