using System.Globalization;
using System.Net;
using System.Text;
using System.Text.Json;
using ClosedXML.Excel;
using Lozema.Admin.Audit;
using Lozema.Admin.Host.Services;
using Lozema.Admin.Sales;
using Microsoft.Extensions.DependencyInjection;
using Serenity.Data;
using Serenity.Services;
using Xunit;

namespace Lozema.Admin.Tests;

/// <summary>SEC-13, AR-38 and AR-40: the same rows as on the screen, no formula of a stranger, and an entry in the audit log.</summary>
public sealed class ExportTests(AdminServer server)
{
    private const string Formula = "=HYPERLINK(\"http://example.com\",\"تجربة\")";

    [Fact]
    public async Task Excel_gets_the_filtered_rows_from_right_to_left_and_a_formula_stays_a_text()
    {
        await AddProductsAsync("EX-800", 3);
        using var admin = await server.SignedInAsync(AdminServer.Administrator);
        using var answer = await ExportAsync(admin, "Product", new { ContainsText = "EX-800", Sort = (List<string>)["Code DESC"], Format = "xlsx", TimeZone = "Asia/Riyadh" });
        Assert.Equal(HttpStatusCode.OK, answer.StatusCode);
        Assert.Matches(@"^products-\d{4}-\d\d-\d\d\.xlsx$", answer.Content.Headers.ContentDisposition!.FileName!.Trim('"'));

        using var book = new XLWorkbook(await answer.Content.ReadAsStreamAsync(TestContext.Current.CancellationToken));
        var sheet = book.Worksheet(1);
        Assert.True(sheet.RightToLeft);
        Assert.Equal("رمز المنتج", sheet.Cell(1, 1).GetString());
        Assert.Equal(["EX-8003", "EX-8002", "EX-8001"], sheet.RowsUsed().Skip(1).Select(row => row.Cell(1).GetString()));
        var name = sheet.Cell(2, 2);
        Assert.Equal((Formula, false, true), (name.GetString(), name.HasFormula, name.Style.IncludeQuotePrefix));
        Assert.Equal(12.5, sheet.Cell(2, 6).GetDouble());
        Assert.Equal("مسودة", sheet.Cell(2, 5).GetString());
        Assert.Equal(XLDataType.DateTime, sheet.Cell(2, 14).DataType);
    }

    [Fact]
    public async Task Csv_opens_as_Arabic_and_a_formula_is_made_harmless()
    {
        await AddProductsAsync("EY-800", 1);
        using var admin = await server.SignedInAsync(AdminServer.Administrator);
        using var answer = await ExportAsync(admin, "Product", new { ContainsText = "EY-800", Format = "csv", TimeZone = "Asia/Riyadh" });
        var bytes = await answer.Content.ReadAsByteArrayAsync(TestContext.Current.CancellationToken);
        Assert.Equal(Encoding.UTF8.GetPreamble(), bytes[..3]);
        var lines = Encoding.UTF8.GetString(bytes[3..]).Split("\r\n");
        Assert.StartsWith("رمز المنتج,الاسم بالعربية,", lines[0], StringComparison.Ordinal);
        Assert.StartsWith("EY-8001,\"'=HYPERLINK(\"\"http://example.com\"\",\"\"تجربة\"\")\",,", lines[1], StringComparison.Ordinal);
        Assert.Contains(",12.50,", lines[1], StringComparison.Ordinal);
    }

    [Fact]
    public async Task An_export_needs_the_right_to_the_list_and_is_in_the_audit_log()
    {
        using var stranger = await server.SignedInAsync(AdminServer.WithoutRights);
        // Somebody who does nothing else: other tests export at the same time as the administrator.
        using var reader = await server.WithRightsAsync("export-reader", ProductPermissions.View, OrderPermissions.View, AuditPermissions.Read);
        var before = await server.Database.ReadAsync<long>("""SELECT coalesce(max("AuditEntryId"), 0)::bigint FROM "AuditEntries" """);
        foreach (var service in new[] { "Sales/Product", "Sales/Order", "Audit/AuditEntry" })
        {
            var request = JsonSerializer.Serialize(new { Format = "csv", TimeZone = "Asia/Riyadh" });
            using var refused = await AdminServer.CallAsync(stranger, $"/Services/{service}/Export", request);
            Assert.NotEqual(HttpStatusCode.OK, refused.StatusCode);
            using var given = await AdminServer.CallAsync(reader, $"/Services/{service}/Export", request);
            Assert.Equal(HttpStatusCode.OK, given.StatusCode);
        }
        foreach (var type in new[] { "Sales.Product", "Sales.Order", "Audit.AuditEntry" })
            Assert.Equal(1, await server.Database.ReadAsync<long>($"""
                SELECT count(*) FROM "AuditEntries" WHERE "AuditEntryId" > {before} AND "Action" = 'Export' AND "RecordType" = '{type}'
                AND "Username" = 'export-reader' AND "Changes"->1->>'New' = 'csv'
                """));

        using var form = await ExportAsync(reader, "Order", new { Format = "pdf", TimeZone = "Asia/Riyadh" });
        Assert.Equal(HttpStatusCode.BadRequest, form.StatusCode);
    }

    [Fact]
    public async Task A_list_that_is_too_long_is_refused_and_not_cut_off()
    {
        using var scope = server.Services.CreateScope();
        using var connection = server.Services.GetRequiredService<ISqlConnections>().NewFor<ProductRow>();
        using var work = new UnitOfWork(connection);
        var export = scope.ServiceProvider.GetRequiredService<ListExport>();
        var error = await Assert.ThrowsAsync<ValidationError>(() => export.WriteAsync(work, new ExportRequest { Format = "csv", TimeZone = "Asia/Riyadh" }, new LongList(), "long",
            [new("x", row => row.Code)], TestContext.Current.CancellationToken));
        Assert.Equal("TooMany", error.ErrorCode);
        Assert.Contains("20,000", error.Message, StringComparison.Ordinal);
    }

    private sealed class LongList : IListHandlerAsync<ProductRow>
    {
        public Task<ListResponse<ProductRow>> ListAsync(System.Data.IDbConnection connection, ListRequest request, CancellationToken cancellationToken = default) =>
            Task.FromResult(new ListResponse<ProductRow> { Entities = [.. Enumerable.Range(0, request.Take).Select(_ => new ProductRow { Code = "LO-100" })] });
    }

    private Task<int> AddProductsAsync(string code, int count) => server.Database.ReadAsync<int>($"""
        WITH c AS (INSERT INTO "Categories" ("ArabicName", "InsertDate", "InsertUserId") VALUES ('فئة {code}', now(), 0) RETURNING "CategoryId")
        INSERT INTO "Products" ("Code", "ArabicName", "CategoryId", "Status", "Price", "InsertDate", "InsertUserId")
        SELECT '{code}' || n, '{Formula}', "CategoryId", 'draft', 12.5, now(), 0 FROM c, generate_series(1, {count.ToString(CultureInfo.InvariantCulture)}) n RETURNING "ProductId"
        """);

    [Fact]
    public async Task One_person_exports_only_so_often_and_others_go_on()
    {
        using var busy = await server.WithRightsAsync("test-export-often", ProductPermissions.View);
        using var other = await server.WithRightsAsync("test-export-other", ProductPermissions.View);
        var small = new { ContainsText = "no product has this name", Format = "csv", TimeZone = "Asia/Riyadh" };
        for (var i = 0; i < ListExport.MostInAMinute; i++)
            (await ExportAsync(busy, "Product", small)).EnsureSuccessStatusCode().Dispose();
        using var refused = await ExportAsync(busy, "Product", small);
        Assert.Equal(HttpStatusCode.BadRequest, refused.StatusCode);
        Assert.Contains("TooOften", await refused.Content.ReadAsStringAsync(TestContext.Current.CancellationToken), StringComparison.Ordinal);
        (await ExportAsync(other, "Product", small)).EnsureSuccessStatusCode().Dispose();
    }

    private static Task<HttpResponseMessage> ExportAsync(HttpClient person, string list, object request) =>
        AdminServer.CallAsync(person, $"/Services/Sales/{list}/Export", JsonSerializer.Serialize(request));
}
