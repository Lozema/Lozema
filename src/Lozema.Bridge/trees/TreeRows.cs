using System.Data;
using System.Globalization;
using Serenity.Data;
using Serenity.Services;

namespace Lozema.Bridge.Trees;

/// <summary>
/// The parts of <see cref="TreeListHandler{TRow}"/> and <see cref="TreeSaveHandler{TRow}"/>, for handlers that have another base already.
/// The queries are written for PostgreSQL.
/// </summary>
public static class TreeRows
{
    /// <summary>More than a page asks for at once.</summary>
    public const int MostAbove = 1000;
    /// <summary>A tree that is damaged and runs in a circle still gets an answer.</summary>
    private const int DeepestLevel = 1000;
    /// <summary>Between two neighbours, so that a move changes only the record that moves.</summary>
    private const long Gap = 1024;

    private sealed class Levels
    {
        public bool HasParent { get; init; }
        public int Above { get; init; }
        public int Below { get; init; }
        public bool IsBelowItself { get; init; }
    }

    private sealed class Neighbour
    {
        public long Id { get; init; }
        public long? Place { get; init; }
    }

    /// <summary>Leaves only the records of the branch, or above the records, that the request names. Call it in <c>ApplyFiltersAsync</c>.</summary>
    public static void KeepBranch(SqlQuery query, ITreeRow row, ListRequest request)
    {
        ArgumentNullException.ThrowIfNull(query);
        ArgumentNullException.ThrowIfNull(row);
        if (request is not TreeListRequest asked)
            return;
        if (asked.Branch is { } branch)
            query.Where(branch.Of is { } top ? new Criteria(row.ParentIdField) == top : new Criteria(row.ParentIdField).IsNull());
        if (asked.Above is not { } below)
            return;
        if (below.Count > MostAbove)
            throw new ValidationError("TooManyRecords", nameof(asked.Above), $"At most {MostAbove} records.");
        var (table, id, parent) = NamesOf(row, query.Dialect());
        // Numbers, so nothing of the request can be read as SQL.
        var keys = string.Join(',', below.Select(key => key.ToString(CultureInfo.InvariantCulture)).DefaultIfEmpty("NULL"));
        query.Where(new Criteria($"""
            {row.GetIdField().Expression} IN (WITH RECURSIVE above AS (
                SELECT c.{parent} AS "Key", 1 AS "Level" FROM {table} c WHERE c.{id} IN ({keys})
                UNION SELECT c.{parent}, a."Level" + 1 FROM {table} c JOIN above a ON c.{id} = a."Key" WHERE a."Level" < {DeepestLevel})
                SELECT "Key" FROM above WHERE "Key" IS NOT NULL)
            """));
    }

    /// <summary>
    /// Tells why a record may not go there, or null when it may. Until the end of the transaction nobody else changes the tree: two people could otherwise put
    /// two records below each other.
    /// </summary>
    /// <param name="id">Null for a record that is new.</param>
    /// <param name="mostLevels">Zero for as many as people like.</param>
    public static TreeProblem? ProblemAt(IDbConnection connection, ITreeRow row, long? id, long parent, int mostLevels = 0)
    {
        ArgumentNullException.ThrowIfNull(connection);
        ArgumentNullException.ThrowIfNull(row);
        Hold(connection, row);
        var (table, key, above) = NamesOf(row, connection.GetDialect());
        var levels = connection.Query<Levels>($"""
            WITH RECURSIVE above AS (
                SELECT {key} AS "Key", {above} AS "Parent", 1 AS "Level" FROM {table} WHERE {key} = @parent
                UNION ALL SELECT c.{key}, c.{above}, a."Level" + 1 FROM {table} c JOIN above a ON c.{key} = a."Parent" WHERE a."Level" < {DeepestLevel}),
            below AS (
                SELECT {key} AS "Key", 1 AS "Level" FROM {table} WHERE {key} = @id
                UNION SELECT c.{key}, b."Level" + 1 FROM {table} c JOIN below b ON c.{above} = b."Key" WHERE @mostLevels > 0 AND b."Level" <= @mostLevels)
            SELECT EXISTS (SELECT 1 FROM above) AS "HasParent", COALESCE((SELECT max("Level") FROM above), 0) AS "Above",
                COALESCE((SELECT max("Level") FROM below), 1) AS "Below", EXISTS (SELECT 1 FROM above WHERE "Key" = @id) AS "IsBelowItself"
            """, new { parent, id = id ?? 0, mostLevels }).Single();
        return !levels.HasParent ? TreeProblem.NoSuchParent
            : levels.IsBelowItself ? TreeProblem.BelowItself
            : mostLevels > 0 && levels.Above + levels.Below > mostLevels ? TreeProblem.TooManyLevels
            : null;
    }

    /// <summary>The number that puts a record between two others of a branch. When they are gone from there, or none is named, it is the end. Only when there is no room are the others numbered again.</summary>
    public static long PlaceIn(IDbConnection connection, ITreeRow row, long? id, long? parent, TreePlace? place)
    {
        ArgumentNullException.ThrowIfNull(connection);
        ArgumentNullException.ThrowIfNull(row);
        var dialect = connection.GetDialect();
        var number = dialect.QuoteIdentifier((row.PlaceField ?? throw new ArgumentException("The row has no place.", nameof(row))).Name);
        Hold(connection, row);
        var (table, key, above) = NamesOf(row, dialect);
        var beside = connection.Query<Neighbour>(
            $"""SELECT {key} AS "Id", {number} AS "Place" FROM {table} WHERE {above} IS NOT DISTINCT FROM @parent AND {key} <> @id ORDER BY {number}, {key}""",
            new { parent, id = id ?? 0 }).ToList();
        var at = IndexOf(place?.Before) is >= 0 and var next ? next : IndexOf(place?.After) is >= 0 and var last ? last + 1 : beside.Count;
        if (beside.Exists(one => one.Place is null) || (at > 0 && at < beside.Count && beside[at].Place - beside[at - 1].Place < 2))
        {
            connection.Execute($"UPDATE {table} SET {number} = n.at * {Gap} FROM unnest(@ids) WITH ORDINALITY AS n(id, at) WHERE {key} = n.id", new { ids = beside.Select(one => one.Id).ToArray() });
            beside = [.. beside.Select((one, index) => new Neighbour { Id = one.Id, Place = (index + 1) * Gap })];
        }
        return beside.Count == 0 ? Gap
            : at == 0 ? beside[0].Place!.Value - Gap
            : at == beside.Count ? beside[^1].Place!.Value + Gap
            : beside[at - 1].Place!.Value + (beside[at].Place!.Value - beside[at - 1].Place!.Value) / 2;

        int IndexOf(long? one) => one is null ? -1 : beside.FindIndex(other => other.Id == one);
    }

    private static void Hold(IDbConnection connection, ITreeRow row) =>
        connection.Execute($"LOCK TABLE {connection.GetDialect().QuoteIdentifier(row.Table)} IN SHARE ROW EXCLUSIVE MODE");

    private static (string Table, string Id, string Parent) NamesOf(ITreeRow row, ISqlDialect dialect) =>
        (dialect.QuoteIdentifier(row.Table), dialect.QuoteIdentifier(row.GetIdField().Name), dialect.QuoteIdentifier(row.ParentIdField.Name));
}
