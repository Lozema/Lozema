using Lozema.Modules;
using Lozema.Modules.Testing;
using Xunit;

namespace __SPACE__.Tests;

public sealed class __NAME__Tests
{
    [Fact]
    public async Task Somebody_adds_a_note_and_others_read_it()
    {
        await using var host = await ModuleTestHost.StartAsync(cancellationToken: TestContext.Current.CancellationToken);
        await host.ActionAsync("add", new { text = "<مرحبا>" }, new TestPerson("Edit"));
        Assert.Contains("&lt;مرحبا&gt;", (await host.PageAsync(person: new TestPerson("View"))).Html);
        await Assert.ThrowsAsync<ModuleProblem>(() => host.ActionAsync("add", new { text = "" }));
    }

    [Fact]
    public async Task Every_change_of_the_tables_has_a_way_back()
    {
        await using var host = await ModuleTestHost.StartAsync(cancellationToken: TestContext.Current.CancellationToken);
        await host.CheckMigrationsAsync();
    }
}
