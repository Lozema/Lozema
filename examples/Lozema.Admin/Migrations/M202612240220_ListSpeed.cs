using FluentMigrator;
using Lozema.AspNetCore.Search;

namespace Lozema.Admin.Migrations;

/// <summary>
/// Lets the lists answer quickly among many rows. The database fills the new columns by itself from the texts beside them: they hold
/// nothing new, nobody sees them, and without them every search cleaned the texts of all candidates again.
/// </summary>
[Migration(202612240220, "List speed")]
public sealed class M202612240220_ListSpeed : Migration
{
    private static readonly (string Table, string[] Texts)[] Searched =
    [
        ("Orders", ["CustomerName"]),
        ("Products", ["Code", "ArabicName", "EnglishName"]),
        ("Users", ["Username", "DisplayName", "Email"]),
        ("StockMovements", ["ProductCode", "ProductName"]),
    ];

    /// <summary>The orders in which the lists open, or are sorted most.</summary>
    private static readonly (string Table, string Column, string Key)[] Sorted =
    [
        ("Orders", "CustomerName", "OrderId"),
        ("Products", "ArabicName", "ProductId"),
        ("Users", "DisplayName", "UserId"),
    ];

    public override void Up()
    {
        foreach (var (table, texts) in Searched)
        {
            // A line break between the texts, because no typed word holds one.
            var copy = string.Join(" || chr(10) || ", texts.Select(text => $"""COALESCE({ArabicSearch.TextFunction}("{text}"), '')"""));
            Execute.Sql($"""ALTER TABLE "{table}" ADD COLUMN "SearchText" text NOT NULL GENERATED ALWAYS AS ({copy}) STORED""");
            Execute.Sql($"""CREATE INDEX "IX_{table}_SearchText" ON "{table}" USING gin ("SearchText" gin_trgm_ops)""");
        }

        foreach (var (table, column, key) in Sorted)
            Execute.Sql($"""CREATE INDEX "IX_{table}_{column}" ON "{table}" ("{column}", "{key}")""");
    }

    public override void Down()
    {
        foreach (var (table, column, _) in Sorted)
            Execute.Sql($"""DROP INDEX "IX_{table}_{column}" """);
        foreach (var (table, _) in Searched)
            Execute.Sql($"""ALTER TABLE "{table}" DROP COLUMN "SearchText" """);
    }
}
