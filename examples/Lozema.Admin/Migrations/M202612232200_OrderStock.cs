using FluentMigrator;

namespace Lozema.Admin.Migrations;

/// <summary>
/// A new order takes its products from the stock, and its cancellation gives them back. The database does it, because orders arrive
/// from outside and not through a service, so no way in can forget it. An order that asks for more than there is, is refused whole.
/// </summary>
[Migration(202612232200, "OrderStock")]
public sealed class M202612232200_OrderStock : Migration
{
    public override void Up()
    {
        // What a line took. Orders from before this rule took nothing, so their cancellation gives nothing back.
        Alter.Table("OrderLines").AddColumn("StockTaken").AsInt32().NotNullable().WithDefaultValue(0);
        Execute.Sql("""ALTER TABLE "OrderLines" ADD CONSTRAINT "CK_OrderLines_StockTaken" CHECK ("StockTaken" IN (0, "Quantity"))""");

        // The products are always locked in the same order, so that two orders at once cannot wait for each other here.
        Execute.Sql("""
            CREATE FUNCTION lozema_move_stock(order_id integer, products integer[], pieces bigint[], person integer) RETURNS void LANGUAGE plpgsql AS $$
            DECLARE moved record; product "Products"%ROWTYPE; now_there integer;
            BEGIN
                FOR moved IN SELECT id, sum(amount)::integer AS amount FROM unnest(products, pieces) AS m(id, amount) WHERE id IS NOT NULL GROUP BY id ORDER BY id LOOP
                    SELECT * INTO product FROM "Products" WHERE "ProductId" = moved.id FOR NO KEY UPDATE;
                    now_there := product."Stock" + moved.amount;
                    IF now_there < 0 THEN
                        RAISE EXCEPTION 'Order % asks for % of product %, and there are %.', order_id, -moved.amount, product."Code", product."Stock"
                            USING ERRCODE = 'check_violation', CONSTRAINT = 'CK_Products_Amounts';
                    END IF;
                    UPDATE "Products" SET "Stock" = now_there, "UpdateDate" = now(), "UpdateUserId" = coalesce(person, 0) WHERE "ProductId" = moved.id;
                    -- The same form as FieldChange.cs writes.
                    INSERT INTO "AuditEntries" ("UserId", "Username", "Action", "RecordType", "RecordId", "RecordName", "Changes")
                    VALUES (person, (SELECT "Username" FROM "Users" WHERE "UserId" = person), 'Update', 'Sales.Product', moved.id::text, product."ArabicName", jsonb_build_array(
                        jsonb_build_object('Field', 'Stock', 'Type', 'number', 'Old', product."Stock", 'New', now_there),
                        jsonb_build_object('Field', 'ByOrder', 'Type', 'text', 'New', order_id::text)));
                END LOOP;
            END $$;

            -- A line that says itself what it took was counted already. Past orders that are brought in later take nothing.
            CREATE FUNCTION lozema_order_takes_stock() RETURNS trigger LANGUAGE plpgsql AS $$
            DECLARE arrived record;
            BEGIN
                FOR arrived IN SELECT l."OrderId" AS id, array_agg(l."OrderLineId") AS lines, array_agg(l."ProductId") AS products, array_agg(-l."Quantity"::bigint) AS pieces
                    FROM added l JOIN "Orders" o ON o."OrderId" = l."OrderId"
                    WHERE o."Status" = 'new' AND l."StockTaken" = 0 AND l."ProductId" IS NOT NULL GROUP BY l."OrderId" ORDER BY l."OrderId" LOOP
                    PERFORM lozema_move_stock(arrived.id, arrived.products, arrived.pieces, NULL);
                    UPDATE "OrderLines" SET "StockTaken" = "Quantity" WHERE "OrderLineId" = ANY (arrived.lines);
                END LOOP;
                RETURN NULL;
            END $$;
            CREATE TRIGGER "TR_OrderLines_TakeStock" AFTER INSERT ON "OrderLines" REFERENCING NEW TABLE AS added
            FOR EACH STATEMENT EXECUTE FUNCTION lozema_order_takes_stock();

            CREATE FUNCTION lozema_order_gives_back() RETURNS trigger LANGUAGE plpgsql AS $$
            BEGIN
                PERFORM lozema_move_stock(NEW."OrderId", array_agg("ProductId"), array_agg("StockTaken"::bigint), NEW."UpdateUserId")
                    FROM "OrderLines" WHERE "OrderId" = NEW."OrderId" AND "StockTaken" > 0;
                UPDATE "OrderLines" SET "StockTaken" = 0 WHERE "OrderId" = NEW."OrderId" AND "StockTaken" > 0;
                RETURN NULL;
            END $$;
            CREATE TRIGGER "TR_Orders_GiveBack" AFTER UPDATE OF "Status" ON "Orders" FOR EACH ROW
            WHEN (NEW."Status" = 'cancelled' AND OLD."Status" <> 'cancelled') EXECUTE FUNCTION lozema_order_gives_back();
            """);
    }

    public override void Down()
    {
        Execute.Sql("""
            DROP TRIGGER "TR_Orders_GiveBack" ON "Orders";
            DROP TRIGGER "TR_OrderLines_TakeStock" ON "OrderLines";
            DROP FUNCTION lozema_order_gives_back();
            DROP FUNCTION lozema_order_takes_stock();
            DROP FUNCTION lozema_move_stock(integer, integer[], bigint[], integer);
            ALTER TABLE "OrderLines" DROP CONSTRAINT "CK_OrderLines_StockTaken";
            """);
        Delete.Column("StockTaken").FromTable("OrderLines");
    }
}
