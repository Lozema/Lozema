using System.Collections;
using System.Globalization;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;
using Npgsql;
using NpgsqlTypes;

namespace Lozema.Modules.Hosting;

/// <summary>Runs the commands of a module in its own schema, for one company.</summary>
/// <param name="version">The version that runs the commands. When another one is installed by now, they are refused, because the tables may be others too.</param>
public sealed class ModuleDatabase(Func<CancellationToken, Task<NpgsqlConnection>> open, string moduleId, int companyId, SemanticVersion? version = null) : IModuleDatabase
{
    /// <summary>A module that needs more rows reads them in parts.</summary>
    public const int MostRows = 10_000;
    private const int MostCommands = 100;
    private const int StatementSeconds = 10;

    public async Task<IReadOnlyList<ModuleResult>> RunAsync(IReadOnlyList<ModuleCommand> commands, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(commands);
        ArgumentOutOfRangeException.ThrowIfGreaterThan(commands.Count, MostCommands);
        await using var connection = await open(cancellationToken).ConfigureAwait(false);
        await using var transaction = await connection.BeginTransactionAsync(cancellationToken).ConfigureAwait(false);
        // Many calls of a module run beside each other, and none beside a change of its tables.
        await connection.RunAsync("SELECT pg_advisory_xact_lock_shared(hashtextextended($1, 0))", cancellationToken, ModuleSchema.LockOf(moduleId)).ConfigureAwait(false);
        if (version is not null && await connection.OneAsync<string>("""SELECT "Version" FROM "Modules" WHERE "ModuleId" = $1""", cancellationToken, moduleId).ConfigureAwait(false) is { } installed && installed != version.ToString())
            throw new InvalidOperationException($"Version {version} of the module was replaced by {installed}.");
        await connection.RunAsync($"SELECT set_config('search_path', $1, true), set_config('{ModuleSchema.CompanySetting}', $2, true), set_config('statement_timeout', $3, true)",
            cancellationToken, Sql.Name(ModuleSchema.NameOf(moduleId)), companyId.ToString(CultureInfo.InvariantCulture), $"{StatementSeconds}s").ConfigureAwait(false);
        var results = new List<ModuleResult>();
        foreach (var command in commands)
            results.Add(await RunAsync(connection, command, cancellationToken).ConfigureAwait(false));
        await transaction.CommitAsync(cancellationToken).ConfigureAwait(false);
        return results;
    }

    private static async Task<ModuleResult> RunAsync(NpgsqlConnection connection, ModuleCommand asked, CancellationToken cancellationToken)
    {
#pragma warning disable CA2100 // The text comes from the code of the module, and its values are parameters.
        await using var command = new NpgsqlCommand(asked.Sql, connection);
#pragma warning restore CA2100
        foreach (var (name, value) in asked.Values)
            // PostgreSQL reads the text as the type that stands at this place.
            command.Parameters.Add(new NpgsqlParameter(name, NpgsqlDbType.Unknown) { Value = (object?)TextOf(value) ?? DBNull.Value });
        await using var reader = await command.ExecuteReaderAsync(cancellationToken).ConfigureAwait(false);
        var rows = new List<JsonObject>();
        while (await reader.ReadAsync(cancellationToken).ConfigureAwait(false))
        {
            if (rows.Count == MostRows)
                throw new InvalidOperationException($"A query of a module may return at most {MostRows} rows. Add LIMIT.");
            var row = new JsonObject();
            for (var i = 0; i < reader.FieldCount; i++)
                row[reader.GetName(i)] = await reader.IsDBNullAsync(i, cancellationToken).ConfigureAwait(false) ? null
                    : reader.GetDataTypeName(i) is "jsonb" or "json" ? JsonNode.Parse(reader.GetString(i)) : NodeOf(reader.GetValue(i));
            rows.Add(row);
        }
        return new(rows, Math.Max(0, reader.RecordsAffected));
    }

    /// <summary>A value as PostgreSQL reads it. A list becomes an array, for <c>= ANY(@ids)</c>, and an object stays JSON.</summary>
    private static string? TextOf(JsonNode? value) => value switch
    {
        null => null,
        JsonArray list => ArrayOf(list),
        JsonValue one when one.GetValueKind() == JsonValueKind.String => one.GetValue<string>(),
        _ => value.ToJsonString(ModuleJson.Options),
    };

    private static string ArrayOf(JsonArray list)
    {
        var text = new StringBuilder("{");
        foreach (var one in list)
        {
            if (text.Length > 1)
                text.Append(',');
            if (TextOf(one) is { } value)
                text.Append('"').Append(value.Replace("\\", "\\\\", StringComparison.Ordinal).Replace("\"", "\\\"", StringComparison.Ordinal)).Append('"');
            else
                text.Append("NULL");
        }
        return text.Append('}').ToString();
    }

    private static JsonNode? NodeOf(object value) => value switch
    {
        string text => JsonValue.Create(text),
        // Every moment is in UTC.
        DateTime time => JsonValue.Create(time.Kind == DateTimeKind.Utc ? time.ToString("yyyy-MM-dd'T'HH:mm:ss.FFFFFFF'Z'", CultureInfo.InvariantCulture) : time.ToString("yyyy-MM-dd'T'HH:mm:ss.FFFFFFF", CultureInfo.InvariantCulture)),
        byte[] bytes => JsonValue.Create(Convert.ToBase64String(bytes)),
        IEnumerable list => new JsonArray([.. list.Cast<object?>().Select(one => one is null ? null : NodeOf(one))]),
        _ => JsonSerializer.SerializeToNode(value, value.GetType(), ModuleJson.Options),
    };
}
