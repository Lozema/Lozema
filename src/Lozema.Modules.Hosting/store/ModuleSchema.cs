using System.Data.Common;
using Npgsql;

namespace Lozema.Modules.Hosting;

/// <summary>
/// The place of a module in the database: the schema <c>mod_&lt;id&gt;</c> with its tables. Every table with a column <c>company_id</c> shows only the rows
/// of the company that a call is for, which PostgreSQL checks itself (row level security).
/// </summary>
public static class ModuleSchema
{
    /// <summary>The function in each schema that says which company a call is for. It is also the default of <c>company_id</c>.</summary>
    public const string CompanyFunction = "lozema_company";
    /// <summary>The setting of the transaction that holds the company.</summary>
    internal const string CompanySetting = "lozema.company";
    private const string Policy = "lozema_company_only";

    /// <summary>Ids hold no underscores, so two modules never share a name.</summary>
    public static string NameOf(string moduleId)
    {
        ArgumentNullException.ThrowIfNull(moduleId);
        return ModuleManifest.IsId(moduleId) ? "mod_" + moduleId.Replace('.', '_') : throw new ArgumentException("This is not the id of a module.", nameof(moduleId));
    }

    /// <summary>The name of the lock that a change of the tables holds alone.</summary>
    internal static string LockOf(string moduleId) => "lozema-module-tables:" + moduleId;

    /// <summary>The numbers and checksums of the migrations that ran, in their order.</summary>
    public static Task<List<(int Number, string Checksum)>> AppliedAsync(DbConnection connection, string moduleId, CancellationToken cancellationToken) =>
        connection.ReadAsync("""SELECT "Number", "Checksum" FROM "ModuleMigrations" WHERE "ModuleId" = $1 ORDER BY "Number" """, row => (row.GetInt32(0), row.GetString(1)), cancellationToken, moduleId);

    /// <summary>
    /// Brings the tables of a module to the state of this package, inside the transaction of the connection: after an error nothing has changed.
    /// </summary>
    /// <param name="applicationUser">The database user of the running application, which gets the right to read and write the tables.</param>
    public static async Task MigrateAsync(NpgsqlConnection connection, ModulePackage package, string applicationUser, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(connection);
        ArgumentNullException.ThrowIfNull(package);
        var id = package.Manifest.Id;
        var schema = Sql.Name(NameOf(id));
        var applied = await AppliedAsync(connection, id, cancellationToken).ConfigureAwait(false);
        if (applied.Count > package.Migrations.Count || applied.Where((one, i) => one != (package.Migrations[i].Number, package.Migrations[i].Checksum)).Any())
            throw new ModuleRefusalException(ModuleObstacles.OtherTables);

        await connection.RunAsync($"""
            CREATE SCHEMA IF NOT EXISTS {schema};
            CREATE OR REPLACE FUNCTION {schema}.{CompanyFunction}() RETURNS integer LANGUAGE sql STABLE AS $$ SELECT NULLIF(current_setting('{CompanySetting}', true), '')::integer $$;
            """, cancellationToken).ConfigureAwait(false);
        await UnprotectAsync(connection, NameOf(id), cancellationToken).ConfigureAwait(false);
        foreach (var migration in package.Migrations.Skip(applied.Count))
        {
            await RunScriptAsync(connection, NameOf(id), migration.Number, migration.Name, migration.Up, cancellationToken).ConfigureAwait(false);
            await connection.RunAsync("""INSERT INTO "ModuleMigrations" ("ModuleId", "Number", "Name", "Checksum", "AppliedDate") VALUES ($1, $2, $3, $4, now())""",
                cancellationToken, id, migration.Number, migration.Name, migration.Checksum).ConfigureAwait(false);
        }
        await ProtectAsync(connection, NameOf(id), applicationUser, cancellationToken).ConfigureAwait(false);
    }

    /// <summary>
    /// Takes back every migration after a number, the newest first, inside the transaction of the connection. What was stored in the tables and
    /// columns that go away is lost, so whoever calls has made sure that this is wanted. <see cref="MigrateAsync"/> with the older package must follow,
    /// because until then the tables do not separate companies.
    /// </summary>
    public static async Task GoBackAsync(NpgsqlConnection connection, ModulePackage package, int after, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(connection);
        ArgumentNullException.ThrowIfNull(package);
        var id = package.Manifest.Id;
        await UnprotectAsync(connection, NameOf(id), cancellationToken).ConfigureAwait(false);
        foreach (var (number, checksum) in (await AppliedAsync(connection, id, cancellationToken).ConfigureAwait(false)).Where(one => one.Number > after).Reverse())
        {
            var migration = package.Migrations.FirstOrDefault(one => one.Number == number && one.Checksum == checksum) ?? throw new ModuleRefusalException(ModuleObstacles.OtherTables);
            await RunScriptAsync(connection, NameOf(id), number, migration.Name, migration.Down, cancellationToken).ConfigureAwait(false);
            await connection.RunAsync("""DELETE FROM "ModuleMigrations" WHERE "ModuleId" = $1 AND "Number" = $2""", cancellationToken, id, number).ConfigureAwait(false);
        }
    }

    /// <summary>Removes the tables of a module with everything in them.</summary>
    public static async Task EraseAsync(NpgsqlConnection connection, string moduleId, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(connection);
        await connection.RunAsync($"DROP SCHEMA IF EXISTS {Sql.Name(NameOf(moduleId))} CASCADE", cancellationToken).ConfigureAwait(false);
        await connection.RunAsync("""DELETE FROM "ModuleMigrations" WHERE "ModuleId" = $1""", cancellationToken, moduleId).ConfigureAwait(false);
    }

    internal static async Task RunScriptAsync(NpgsqlConnection connection, string schema, int number, string name, string sql, CancellationToken cancellationToken)
    {
        try
        {
            // The own schema only, so that a name without a schema never means a table of the application.
            await connection.RunAsync($"SET LOCAL search_path TO {Sql.Name(schema)}", cancellationToken).ConfigureAwait(false);
            await connection.RunAsync(sql, cancellationToken).ConfigureAwait(false);
            await connection.RunAsync("RESET search_path", cancellationToken).ConfigureAwait(false);
        }
        catch (PostgresException error)
        {
            throw new ModuleRefusalException(ModuleObstacles.Migration, $"{number:0000}_{name}: {error.MessageText}");
        }
    }

    /// <summary>
    /// Lets the rest of the transaction see and change the rows of every company, as a migration and a copy must. <see cref="ProtectAsync"/> ends it, or
    /// the end of a transaction that is taken back.
    /// </summary>
    internal static async Task UnprotectAsync(NpgsqlConnection connection, string schema, CancellationToken cancellationToken)
    {
        foreach (var table in await connection.ReadAsync("SELECT c.relname FROM pg_class c JOIN pg_policy p ON p.polrelid = c.oid WHERE c.relnamespace = to_regnamespace($1) AND p.polname = $2",
            row => $"{Sql.Name(schema)}.{Sql.Name(row.GetString(0))}", cancellationToken, schema, Policy).ConfigureAwait(false))
            await connection.RunAsync($"DROP POLICY {Policy} ON {table}; ALTER TABLE {table} NO FORCE ROW LEVEL SECURITY; ALTER TABLE {table} DISABLE ROW LEVEL SECURITY", cancellationToken).ConfigureAwait(false);
    }

    internal static async Task ProtectAsync(NpgsqlConnection connection, string schema, string applicationUser, CancellationToken cancellationToken)
    {
        var tables = await connection.ReadAsync("""
            SELECT c.relname FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace JOIN pg_attribute a ON a.attrelid = c.oid
            WHERE n.nspname = $1 AND c.relkind IN ('r', 'p') AND a.attname = 'company_id' AND NOT a.attisdropped
            """, row => row.GetString(0), cancellationToken, schema).ConfigureAwait(false);
        // PostgreSQL leaves out the owner of a table unless it is forced to. That is needed when the application is the owner. Otherwise it must not be:
        // pg_dump refuses tables that hide rows from the user who makes the backup.
        var force = applicationUser == connection.UserName ? "FORCE" : "NO FORCE";
        foreach (var table in tables.Select(name => $"{Sql.Name(schema)}.{Sql.Name(name)}"))
            await connection.RunAsync($"""
                ALTER TABLE {table} ENABLE ROW LEVEL SECURITY;
                ALTER TABLE {table} {force} ROW LEVEL SECURITY;
                DROP POLICY IF EXISTS {Policy} ON {table};
                CREATE POLICY {Policy} ON {table} USING (company_id = {Sql.Name(schema)}.{CompanyFunction}());
                """, cancellationToken).ConfigureAwait(false);
        // Otherwise a view reads the tables as its owner, who sees every company.
        foreach (var view in await connection.ReadAsync("SELECT c.relname FROM pg_class c WHERE c.relnamespace = to_regnamespace($1) AND c.relkind = 'v'", row => $"{Sql.Name(schema)}.{Sql.Name(row.GetString(0))}", cancellationToken, schema).ConfigureAwait(false))
            await connection.RunAsync($"ALTER VIEW {view} SET (security_invoker = true)", cancellationToken).ConfigureAwait(false);
        await connection.RunAsync($"""
            GRANT USAGE ON SCHEMA {Sql.Name(schema)} TO {Sql.Name(applicationUser)};
            GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA {Sql.Name(schema)} TO {Sql.Name(applicationUser)};
            GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA {Sql.Name(schema)} TO {Sql.Name(applicationUser)};
            """, cancellationToken).ConfigureAwait(false);
    }
}
