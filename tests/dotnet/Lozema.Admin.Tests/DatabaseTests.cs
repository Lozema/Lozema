using Lozema.Admin.Host.Database;
using Lozema.Admin.Host.Identity;
using Microsoft.Extensions.DependencyInjection;
using Serenity.Services;
using Xunit;

namespace Lozema.Admin.Tests;

public sealed class DatabaseTests(AdminServer server)
{
    private const string OwnTables = "SELECT count(*) FROM information_schema.tables WHERE table_schema = 'public' AND table_name <> 'VersionInfo'";

    [Fact]
    public async Task The_server_refuses_to_start_on_an_empty_database()
    {
        await using var database = await TestDatabase.CreateAsync();
        await using var factory = AdminServer.For(database.ConnectionString, migrate: false);

        var error = Assert.Throws<InvalidOperationException>(() => factory.Services);
        Assert.Contains("migrate", error.Message, StringComparison.Ordinal);
        Assert.Equal(0L, await database.ReadAsync<long>(OwnTables));
    }

    [Fact]
    public async Task Migrations_run_up_down_and_up_again()
    {
        await using var database = await TestDatabase.CreateAsync();
        await using var factory = AdminServer.For(database.ConnectionString, migrate: true);
        var migrator = factory.Services.GetRequiredService<DatabaseMigrator>();
        var tables = await database.ReadAsync<long>(OwnTables);
        Assert.True(tables > 0);
        Assert.Empty(migrator.Pending());

        migrator.Down(0);
        Assert.Equal(0L, await database.ReadAsync<long>(OwnTables));
        Assert.Equal(DatabaseMigrator.KnownVersions, migrator.Pending());

        migrator.Up();
        Assert.Equal(tables, await database.ReadAsync<long>(OwnTables));
    }

    [Fact]
    public async Task Times_are_the_right_moment_in_a_database_with_another_time_zone()
    {
        var seconds = await server.Database.ReadAsync<double>(
            $"""SELECT abs(extract(epoch FROM now() - "InsertDate"))::float8 FROM "Users" WHERE "Username" = '{AdminServer.Administrator}'""");
        Assert.InRange(seconds, 0, 600);
    }

    [Fact]
    public void A_second_first_administrator_is_refused() =>
        Assert.Throws<ValidationError>(() => server.Services.GetRequiredService<FirstAdministrator>().Create("intruder", null));

    [Fact]
    public async Task Passwords_are_stored_as_slow_hashes()
    {
        var hash = Convert.FromBase64String((await server.Database.ReadAsync<string>(
            $"""SELECT "PasswordHash" FROM "Users" WHERE "Username" = '{AdminServer.Administrator}'"""))!);
        // Format 1 of ASP.NET Core: marker, then PRF (2 is HMAC-SHA512) and rounds, each as four bytes.
        Assert.Equal(1, hash[0]);
        Assert.Equal(2, hash[4]);
        Assert.InRange(System.Buffers.Binary.BinaryPrimitives.ReadInt32BigEndian(hash.AsSpan(5)), 220_000, int.MaxValue);
    }
}
