using System.Globalization;
using System.Security.Cryptography;
using System.Text;
using Npgsql;

namespace Lozema.Modules.Hosting;

/// <summary>
/// The users of PostgreSQL for modules that run in a process of their own. Such a module may send any command, so nothing but PostgreSQL itself decides
/// what it reaches: for each company it has a user who can read and write its own tables and nothing else, and the rows of this company only. Another
/// user of its own makes its tables. None of them is known to the module, and none can become the user of the application.
/// </summary>
public sealed class ModuleRoles(ModuleStore store, IOptions<ModuleOptions> options)
{
    /// <summary>Holds views of the tables of the application with the rows of one module, for its two kinds of users.</summary>
    internal const string OwnSchema = "lozema_own";
    /// <summary>What the name of the user of a company ends with, before its number.</summary>
    internal const string OfCompany = "_c";
    private const int MostConnections = 5;
    private readonly Dictionary<string, string> texts = [];
    private readonly SemaphoreSlim gate = new(1, 1);
    private (string Key, byte[] Secret)? own;

    /// <summary>Opens the tables of a module for a company, as the user who sees nothing else.</summary>
    internal Task<NpgsqlConnection> OpenForCompanyAsync(string moduleId, int companyId, CancellationToken cancellationToken) => OpenAsync(moduleId, companyId, cancellationToken);

    /// <summary>Ends whatever a user of a module does, also when it does not listen.</summary>
    internal async Task EndAsync(int process)
    {
        await using var connection = await store.OpenForMigrationsAsync(CancellationToken.None).ConfigureAwait(false);
        await connection.OneAsync<bool>("SELECT pg_terminate_backend($1)", CancellationToken.None, process).ConfigureAwait(false);
    }

    /// <summary>
    /// Opens the tables of a module as the user who owns them and nothing else. It may make schemas until the result is closed, because the copies of its
    /// tables are schemas of their own.
    /// </summary>
    internal async Task<ModuleTables> OpenAsOwnerAsync(string moduleId, CancellationToken cancellationToken)
    {
        var connection = await OpenAsync(moduleId, null, cancellationToken).ConfigureAwait(false);
        var owner = connection.UserName!;
        try
        {
            await AsAdminAsync(admin => admin.RunAsync($"GRANT CREATE ON DATABASE {Sql.Name(admin.Database)} TO {Sql.Name(owner)}", cancellationToken), cancellationToken).ConfigureAwait(false);
            return new(connection, await GroupAsync(moduleId, cancellationToken).ConfigureAwait(false), true, () => AsAdminAsync(admin => CloseAsync(admin, moduleId, owner), CancellationToken.None));
        }
        catch
        {
            await connection.DisposeAsync().ConfigureAwait(false);
            throw;
        }
    }

    /// <summary>Removes the users of a module. Its tables must be gone.</summary>
    internal async Task RemoveAsync(string moduleId, CancellationToken cancellationToken)
    {
        await gate.WaitAsync(cancellationToken).ConfigureAwait(false);
        try
        {
            await AsAdminAsync(async admin =>
            {
                foreach (var role in await admin.ReadAsync("""SELECT "Role" FROM "ModuleRoles" WHERE "ModuleId" = $1""", row => row.GetString(0), cancellationToken, moduleId).ConfigureAwait(false))
                    if (await ExistsAsync(admin, role, cancellationToken).ConfigureAwait(false))
                        // What it was allowed to do on things of others.
                        await admin.RunAsync($"DROP OWNED BY {Sql.Name(role)}; DROP ROLE {Sql.Name(role)}", cancellationToken).ConfigureAwait(false);
                await admin.RunAsync("""DELETE FROM "ModuleRoles" WHERE "ModuleId" = $1""", cancellationToken, moduleId).ConfigureAwait(false);
            }, cancellationToken).ConfigureAwait(false);
            foreach (var (name, text) in texts.Where(one => one.Key.StartsWith(moduleId + "/", StringComparison.Ordinal)).ToList())
            {
                await using (var pool = new NpgsqlConnection(text))
                    NpgsqlConnection.ClearPool(pool);
                texts.Remove(name);
            }
        }
        finally
        {
            gate.Release();
        }
    }

    private async Task<NpgsqlConnection> OpenAsync(string moduleId, int? companyId, CancellationToken cancellationToken)
    {
        string text;
        await gate.WaitAsync(cancellationToken).ConfigureAwait(false);
        try
        {
            var name = $"{moduleId}/{companyId}";
            if (!texts.TryGetValue(name, out text!))
                texts[name] = text = await MakeAsync(moduleId, companyId, cancellationToken).ConfigureAwait(false);
        }
        finally
        {
            gate.Release();
        }
        var connection = new NpgsqlConnection(text);
        try
        {
            await connection.OpenAsync(cancellationToken).ConfigureAwait(false);
            return connection;
        }
        catch
        {
            await connection.DisposeAsync().ConfigureAwait(false);
            throw;
        }
    }

    /// <summary>Makes the users when they are not there, and gives them exactly what they need. The text of a connection comes back.</summary>
    private async Task<string> MakeAsync(string moduleId, int? companyId, CancellationToken cancellationToken)
    {
        var (_, secret) = await OwnAsync(cancellationToken).ConfigureAwait(false);
        var (owner, group) = (await NameAsync(moduleId, "_o", cancellationToken).ConfigureAwait(false), await GroupAsync(moduleId, cancellationToken).ConfigureAwait(false));
        var role = companyId is { } number ? await NameAsync(moduleId, OfCompany + number.ToString(CultureInfo.InvariantCulture), cancellationToken).ConfigureAwait(false) : owner;
        var password = Convert.ToHexString(HMACSHA256.HashData(secret, Encoding.UTF8.GetBytes(role)));
        await AsAdminAsync(async admin =>
        {
            // Several servers may begin at the same moment.
            await using var transaction = await admin.BeginTransactionAsync(cancellationToken).ConfigureAwait(false);
            await admin.RunAsync("SELECT pg_advisory_xact_lock(hashtextextended('lozema-module-roles', 0))", cancellationToken).ConfigureAwait(false);
            if (!await admin.OneAsync<bool>("SELECT rolcreaterole OR rolsuper FROM pg_roles WHERE rolname = current_user", cancellationToken).ConfigureAwait(false))
                throw new ModuleRefusalException(ModuleObstacles.NoDatabaseUsers);
            if (!await ExistsAsync(admin, group, cancellationToken).ConfigureAwait(false))
                await admin.RunAsync($"CREATE ROLE {Sql.Name(group)} NOLOGIN", cancellationToken).ConfigureAwait(false);
            foreach (var (one, company) in companyId is null ? new[] { (owner, (int?)null) } : [(owner, null), (role, companyId)])
            {
                var isNew = !await ExistsAsync(admin, one, cancellationToken).ConfigureAwait(false);
                if (isNew)
                    await admin.RunAsync($"CREATE ROLE {Sql.Name(one)} LOGIN NOINHERIT CONNECTION LIMIT {MostConnections * 4}", cancellationToken).ConfigureAwait(false);
                // Through its verifier, so that the password never stands in a log of PostgreSQL.
                if (one == role)
                    await admin.RunAsync($"ALTER ROLE {Sql.Name(one)} PASSWORD '{VerifierOf(password)}'", cancellationToken).ConfigureAwait(false);
                // For backups, and to end what it does. It works in this direction only.
                await admin.RunAsync($"GRANT {Sql.Name(one)} TO CURRENT_USER WITH INHERIT TRUE, SET TRUE", cancellationToken).ConfigureAwait(false);
                await admin.RunAsync("""INSERT INTO "ModuleRoles" ("Role", "ModuleId", "CompanyId") VALUES ($1, $2, $3) ON CONFLICT ("Role") DO NOTHING""", cancellationToken, one, moduleId, company).ConfigureAwait(false);
            }
            await admin.RunAsync("""INSERT INTO "ModuleRoles" ("Role", "ModuleId") VALUES ($1, $2) ON CONFLICT ("Role") DO NOTHING""", cancellationToken, group, moduleId).ConfigureAwait(false);
            await admin.RunAsync($"""
                GRANT USAGE ON SCHEMA {OwnSchema} TO {Sql.Name(role)};
                GRANT SELECT ON {OwnSchema}."Modules" TO {Sql.Name(role)};
                {(companyId is null ? $"""
                    GRANT UPDATE ("Version", "UpdatedDate", "UpdatedUserId") ON {OwnSchema}."Modules" TO {Sql.Name(role)};
                    GRANT SELECT, INSERT, DELETE ON {OwnSchema}."ModuleMigrations", {OwnSchema}."ModuleSettings" TO {Sql.Name(role)};
                    GRANT SELECT ON {OwnSchema}."Updates" TO {Sql.Name(role)};
                    GRANT UPDATE ("HasCopy") ON {OwnSchema}."Updates" TO {Sql.Name(role)};
                    """ : $"GRANT {Sql.Name(group)} TO {Sql.Name(role)} WITH INHERIT TRUE, SET FALSE")};
                """, cancellationToken).ConfigureAwait(false);
            await transaction.CommitAsync(cancellationToken).ConfigureAwait(false);
        }, cancellationToken).ConfigureAwait(false);
        return new NpgsqlConnectionStringBuilder(options.Value.ConnectionString)
        {
            Username = role, Password = password, Passfile = null, SearchPath = OwnSchema, ApplicationName = "lozema-module", Pooling = companyId is not null, MinPoolSize = 0, MaxPoolSize = MostConnections,
            ConnectionIdleLifetime = 60, IncludeErrorDetail = false, Enlist = false,
        }.ConnectionString;
    }

    /// <summary>Takes back that the owner may make schemas, and removes every schema that it made outside of its own names.</summary>
    private static async Task CloseAsync(NpgsqlConnection admin, string moduleId, string owner)
    {
        await admin.RunAsync($"REVOKE CREATE ON DATABASE {Sql.Name(admin.Database)} FROM {Sql.Name(owner)}", CancellationToken.None).ConfigureAwait(false);
        var name = ModuleSchema.NameOf(moduleId);
        foreach (var schema in await admin.ReadAsync("SELECT nspname FROM pg_namespace n JOIN pg_roles r ON r.oid = n.nspowner WHERE r.rolname = $1 AND nspname NOT LIKE 'pg\\_%'", row => row.GetString(0), CancellationToken.None, owner).ConfigureAwait(false))
            if (schema != name && !ModuleCopy.IsNameOf(moduleId, schema))
                await admin.RunAsync($"DROP SCHEMA {Sql.Name(schema)} CASCADE", CancellationToken.None).ConfigureAwait(false);
    }

    private async Task AsAdminAsync(Func<NpgsqlConnection, Task> work, CancellationToken cancellationToken)
    {
        await using var admin = await store.OpenForMigrationsAsync(cancellationToken).ConfigureAwait(false);
        await work(admin).ConfigureAwait(false);
    }

    private static Task<bool> ExistsAsync(NpgsqlConnection connection, string role, CancellationToken cancellationToken) => connection.OneAsync<bool>("SELECT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = $1)", cancellationToken, role);

    private Task<string> GroupAsync(string moduleId, CancellationToken cancellationToken) => NameAsync(moduleId, "_g", cancellationToken);

    /// <summary>Users belong to the whole server, and it may hold several databases of Lozema. So the name comes from this database and from the module.</summary>
    private async Task<string> NameAsync(string moduleId, string ending, CancellationToken cancellationToken) =>
        "lzm_" + Convert.ToHexStringLower(SHA256.HashData(Encoding.UTF8.GetBytes((await OwnAsync(cancellationToken).ConfigureAwait(false)).Key + "/" + moduleId)))[..24] + ending;

    private async Task<(string Key, byte[] Secret)> OwnAsync(CancellationToken cancellationToken)
    {
        if (own is { } known)
            return known;
        await using var connection = await store.OpenAsync(cancellationToken).ConfigureAwait(false);
        await connection.RunAsync("""INSERT INTO "ModuleHosts" ("ModuleHostId", "Key", "Secret") VALUES (1, $1, $2) ON CONFLICT ("ModuleHostId") DO NOTHING""", cancellationToken,
            Convert.ToHexStringLower(RandomNumberGenerator.GetBytes(16)), RandomNumberGenerator.GetBytes(32)).ConfigureAwait(false);
        var read = (await connection.ReadAsync("""SELECT "Key", "Secret" FROM "ModuleHosts" """, row => (row.GetString(0), (byte[])row[1]), cancellationToken).ConfigureAwait(false))[0];
        own = read;
        return read;
    }

    /// <summary>What PostgreSQL stores of a password (SCRAM-SHA-256, RFC 5803).</summary>
    private static string VerifierOf(string password)
    {
        const int rounds = 4096;
        var salt = RandomNumberGenerator.GetBytes(16);
        var salted = Rfc2898DeriveBytes.Pbkdf2(password, salt, rounds, HashAlgorithmName.SHA256, 32);
        var stored = SHA256.HashData(HMACSHA256.HashData(salted, "Client Key"u8));
        return $"SCRAM-SHA-256${rounds}:{Convert.ToBase64String(salt)}${Convert.ToBase64String(stored)}:{Convert.ToBase64String(HMACSHA256.HashData(salted, "Server Key"u8))}";
    }
}

/// <summary>A connection for changing the tables of a module.</summary>
/// <param name="Reader">The database user who reads and writes them afterwards.</param>
/// <param name="IsIsolated">Whether the module runs in a process of its own, so that its tables must keep companies apart without trusting it.</param>
internal sealed record ModuleTables(NpgsqlConnection Connection, string Reader, bool IsIsolated, Func<Task>? End = null) : IAsyncDisposable
{
    public async ValueTask DisposeAsync()
    {
        await Connection.DisposeAsync().ConfigureAwait(false);
        if (End is not null)
            await End().ConfigureAwait(false);
    }
}
