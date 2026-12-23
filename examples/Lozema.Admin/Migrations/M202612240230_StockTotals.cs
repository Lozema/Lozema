using FluentMigrator;

namespace Lozema.Admin.Migrations;

/// <summary>
/// The stock of a product over all warehouses, ready to sort and filter by. "WarehouseStock" stays the only place where stock is written:
/// the database itself carries every change over, in the same transaction, so the two cannot differ. Before, a list by stock added up
/// all warehouses of all products each time.
/// </summary>
[Migration(202612240230, "Stock totals")]
public sealed class M202612240230_StockTotals : Migration
{
    public override void Up() => Execute.Sql("""
        CREATE TABLE "ProductStock" (
            "ProductId" integer NOT NULL CONSTRAINT "PK_ProductStock" PRIMARY KEY CONSTRAINT "FK_ProductStock_Products" REFERENCES "Products" ("ProductId") ON DELETE CASCADE,
            "OnHand" bigint NOT NULL,
            "Reserved" bigint NOT NULL);

        CREATE FUNCTION lozema_add_up_stock() RETURNS trigger LANGUAGE plpgsql AS $$
        BEGIN
            -- A product that is deleted takes both tables with it, so there may be nothing left to change.
            IF TG_OP <> 'INSERT' THEN
                UPDATE "ProductStock" SET "OnHand" = "OnHand" - OLD."OnHand", "Reserved" = "Reserved" - OLD."Reserved" WHERE "ProductId" = OLD."ProductId";
            END IF;
            IF TG_OP <> 'DELETE' THEN
                INSERT INTO "ProductStock" AS total ("ProductId", "OnHand", "Reserved") VALUES (NEW."ProductId", NEW."OnHand", NEW."Reserved")
                ON CONFLICT ("ProductId") DO UPDATE SET "OnHand" = total."OnHand" + excluded."OnHand", "Reserved" = total."Reserved" + excluded."Reserved";
            END IF;
            RETURN NULL;
        END $$;

        LOCK TABLE "WarehouseStock" IN SHARE ROW EXCLUSIVE MODE;
        CREATE TRIGGER "TR_WarehouseStock_Total" AFTER INSERT OR UPDATE OR DELETE ON "WarehouseStock" FOR EACH ROW EXECUTE FUNCTION lozema_add_up_stock();
        INSERT INTO "ProductStock" ("ProductId", "OnHand", "Reserved") SELECT "ProductId", sum("OnHand"), sum("Reserved") FROM "WarehouseStock" GROUP BY "ProductId";
        """);

    public override void Down() => Execute.Sql("""
        DROP TRIGGER "TR_WarehouseStock_Total" ON "WarehouseStock";
        DROP FUNCTION lozema_add_up_stock();
        DROP TABLE "ProductStock";
        """);
}
