using FluentMigrator;

namespace Lozema.Admin.Migrations;

/// <summary>
/// QA-03.1. The two columns that were still sorted from the whole table every time: the email address of the people and the code of the product in
/// the stock movements. As in <see cref="M202612240220_ListSpeed"/> each index holds the search text too, or a search in this order would fetch every row.
/// </summary>
[Migration(202612281000, "List orders")]
public sealed class M202612281000_ListOrders : Migration
{
    private static readonly (string Table, string Column, string Key)[] Sorted =
    [
        ("Users", "Email", "UserId"),
        ("StockMovements", "ProductCode", "MovementId"),
    ];

    public override void Up()
    {
        foreach (var (table, column, key) in Sorted)
            Execute.Sql($"""CREATE INDEX "IX_{table}_{column}" ON "{table}" ("{column}", "{key}") INCLUDE ("SearchText")""");
    }

    public override void Down()
    {
        foreach (var (table, column, _) in Sorted)
            Execute.Sql($"""DROP INDEX "IX_{table}_{column}" """);
    }
}
