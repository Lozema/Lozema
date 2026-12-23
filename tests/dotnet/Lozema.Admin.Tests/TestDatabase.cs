using Npgsql;

namespace Lozema.Admin.Tests;

/// <summary>A new empty database on the test server, removed at the end. It never touches a database it did not create.</summary>
public sealed class TestDatabase : IAsyncDisposable
{
    private readonly string server;
    private readonly string name;

    private TestDatabase(string server, string name) => (this.server, this.name) = (server, name);

    public string ConnectionString => new NpgsqlConnectionStringBuilder(server) { Database = name }.ConnectionString;

    public static async Task<TestDatabase> CreateAsync()
    {
        var server = Environment.GetEnvironmentVariable("LOZEMA_TEST_DATABASE") is { Length: > 0 } text
            ? text
            : throw new InvalidOperationException(
                "Set LOZEMA_TEST_DATABASE to a PostgreSQL server for tests, for example Host=localhost;Username=lozema_test;Password=... The user must be allowed to create databases.");
        var database = new TestDatabase(server, $"lozema_run_{Guid.NewGuid():N}");
        await database.OnServerAsync($"CREATE DATABASE {database.name}");
        // A time zone far from UTC, so that a time saved without its zone shows up as wrong.
        await database.OnServerAsync($"ALTER DATABASE {database.name} SET timezone TO 'Asia/Riyadh'");
        return database;
    }

    public async Task<T?> ReadAsync<T>(string sql)
    {
        await using var connection = new NpgsqlConnection(ConnectionString);
        await connection.OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        return await command.ExecuteScalarAsync() is T value ? value : default;
    }

    public async ValueTask DisposeAsync() => await OnServerAsync($"DROP DATABASE {name} WITH (FORCE)");

    private async Task OnServerAsync(string sql)
    {
        await using var connection = new NpgsqlConnection(server);
        await connection.OpenAsync();
        await using var command = new NpgsqlCommand(sql, connection);
        await command.ExecuteNonQueryAsync();
    }
}
