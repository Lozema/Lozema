using Lozema.Modules;
using Lozema.Modules.Hosting;
using Lozema.Modules.Testing;
using Xunit;

namespace Example.Announcements.Tests;

public sealed class AnnouncementsTests
{
    private static readonly TestPerson Reader = new("View") { UserId = 2 };
    private static readonly TestPerson Writer = new("Manage");

    [Fact]
    public async Task Somebody_writes_and_everybody_with_the_right_reads()
    {
        await using var host = await ModuleTestHost.StartAsync(cancellationToken: TestContext.Current.CancellationToken);
        Assert.Contains("There are no announcements.", (await host.PageAsync(person: Reader with { Language = "en" })).Html, StringComparison.Ordinal);

        var id = (await host.ActionAsync("save", new { title = "العيد <b>قريب</b>", text = "إجازة", pinned = true }, Writer)).GetProperty("id").GetInt32();
        var page = await host.PageAsync(person: Reader);
        Assert.Contains("العيد &lt;b&gt;قريب&lt;/b&gt;", page.Html, StringComparison.Ordinal);
        Assert.Contains("مثبت", page.Html, StringComparison.Ordinal);
        Assert.DoesNotContain("/edit", page.Html, StringComparison.Ordinal);
        Assert.Contains("العيد", (await host.PartAsync(ModulePlaces.Dashboard, "latest", Reader)).Html, StringComparison.Ordinal);
        Assert.Equal((1, "example.announcements/announced"), Assert.Single(await host.PublishedAsync()) is var (company, name, _) ? (company, name) : default);

        await host.ActionAsync("save", new { id = $"{id}", title = "انتهى", text = "شكرًا" }, Writer);
        Assert.Contains("value=\"انتهى\"", (await host.PageAsync("edit", Writer, new { id })).Html, StringComparison.Ordinal);
        await host.ActionAsync("delete", new { id }, Writer);
        await Assert.ThrowsAsync<ModuleProblem>(() => host.PageAsync("edit", Writer, new { id }));
    }

    [Fact]
    public async Task A_reader_cannot_write_and_a_stranger_sees_nothing()
    {
        await using var host = await ModuleTestHost.StartAsync(cancellationToken: TestContext.Current.CancellationToken);
        await Assert.ThrowsAsync<ModuleAccessException>(() => host.ActionAsync("save", new { title = "a", text = "b" }, Reader));
        await Assert.ThrowsAsync<ModuleAccessException>(() => host.PageAsync("edit", Reader));
        await Assert.ThrowsAsync<ModuleAccessException>(() => host.PageAsync(person: new TestPerson()));
    }

    [Fact]
    public async Task A_missing_title_is_named_with_its_field()
    {
        await using var host = await ModuleTestHost.StartAsync(cancellationToken: TestContext.Current.CancellationToken);
        var problem = await Assert.ThrowsAsync<ModuleProblem>(() => host.ActionAsync("save", new { title = " ", text = "b" }, Writer with { Language = "en" }));
        Assert.Equal(("title", "Write a title of 1 to 120 characters."), (problem.Field, problem.Message));
    }

    [Fact]
    public async Task A_company_never_sees_the_announcements_of_another()
    {
        await using var host = await ModuleTestHost.StartAsync(cancellationToken: TestContext.Current.CancellationToken);
        var id = (await host.ActionAsync("save", new { title = "سر", text = "داخلي" }, Writer)).GetProperty("id").GetInt32();
        var other = Writer with { CompanyId = 2 };
        Assert.DoesNotContain("سر", (await host.PageAsync(person: other)).Html, StringComparison.Ordinal);
        await Assert.ThrowsAsync<ModuleProblem>(() => host.PageAsync("edit", other, new { id }));
        await host.ActionAsync("delete", new { id }, other);
        Assert.Contains("سر", (await host.PageAsync(person: Reader)).Html, StringComparison.Ordinal);
    }

    [Fact]
    public async Task Changed_orders_are_counted_also_after_a_restart()
    {
        await using var host = await ModuleTestHost.StartAsync(cancellationToken: TestContext.Current.CancellationToken);
        await host.RaiseAsync("core/sales.order/update", new CoreRecordEvent("Sales.Order", "7", "Update", 1));
        await host.RestartAsync();
        Assert.Contains("التثبيت: 1", (await host.PartAsync(ModulePlaces.Dashboard, "latest", Reader)).Html, StringComparison.Ordinal);
    }

    [Fact]
    public async Task Every_change_of_the_tables_has_a_way_back()
    {
        await using var host = await ModuleTestHost.StartAsync(cancellationToken: TestContext.Current.CancellationToken);
        await host.CheckMigrationsAsync();
    }
}
