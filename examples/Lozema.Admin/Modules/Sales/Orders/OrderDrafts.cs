using System.Data;
using Lozema.Admin.Audit;
using Lozema.Admin.Host.Services;
using Lozema.Admin.Inventory;

namespace Lozema.Admin.Sales;

public sealed class DraftLine
{
    public int ProductId { get; set; }
    public int Quantity { get; set; }
}

public sealed class OrderDraftRequest : ServiceRequest
{
    /// <summary>The same for every try to save this one state, see <see cref="HandledRequests"/>.</summary>
    public Guid? RequestId { get; set; }
    /// <summary>Null for a new order.</summary>
    public int? OrderId { get; set; }
    /// <summary>Of the order as the person saw it. Not for a new one.</summary>
    public int? Version { get; set; }
    public string? CustomerName { get; set; }
    public string? CustomerEmail { get; set; }
    /// <summary>One of <see cref="CustomerLanguage"/>. Null is Arabic.</summary>
    public string? CustomerLanguage { get; set; }
    public string? Payment { get; set; }
    public List<DraftLine>? Lines { get; set; }
}

public sealed class OrderDraftResponse : ServiceResponse
{
    public int OrderId { get; init; }
}

/// <summary>Writes a new order, or changes one that is still a draft. A draft reserves nothing, so the stock is not asked.</summary>
public sealed class OrderDrafts(HandledRequests handled, StockLedger ledger, AuditLog log, IPermissionService permissions, IUserAccessor users, ITextLocalizer texts, TimeProvider clock)
{
    private const int LongestName = 200;
    public const int MostLines = 100;
    private const decimal LargestTotal = 999_999_999_999.99m;

    private sealed class Goods
    {
        public int ProductId { get; set; }
        public string Name { get; set; } = "";
        public string Status { get; set; } = "";
        public decimal Price { get; set; }
        public short TaxRate { get; set; }
    }

    private sealed class Known
    {
        public long OrderLineId { get; set; }
        /// <summary>Null when the product was deleted. Such a line does not stay.</summary>
        public int? ProductId { get; set; }
        public string Name { get; set; } = "";
        public int Quantity { get; set; }
        public decimal Price { get; set; }
    }

    public OrderDraftResponse Save(IUnitOfWork uow, OrderDraftRequest request)
    {
        ArgumentNullException.ThrowIfNull(uow);
        ArgumentNullException.ThrowIfNull(request);
        permissions.ValidatePermission(OrderPermissions.Edit, texts);
        var connection = uow.Connection;
        if (!handled.IsNew(connection, request.RequestId, "Order.SaveDraft", request))
            return new() { OrderId = HandledRequests.RecordOf(connection, request.RequestId!.Value) };

        var customer = request.CustomerName.TrimToNull();
        if (customer is null || customer.Length > LongestName)
            throw Refuse("CustomerNeeded", nameof(OrderRow.CustomerName), SalesTexts.CustomerNeeded, LongestName);
        var email = request.CustomerEmail.TrimToNull();
        if (!CustomerContact.IsAddress(email))
            throw Refuse("WrongCustomerEmail", nameof(OrderRow.CustomerEmail), SalesTexts.WrongCustomerEmail);
        var language = request.CustomerLanguage ?? CustomerLanguage.Arabic;
        if (!StringEnum.GetValues<CustomerLanguage>().Contains(language))
            throw Refuse("WrongCustomerLanguage", nameof(OrderRow.CustomerLanguage), SalesTexts.WrongCustomerLanguage);
        if (request.Payment is null || !StringEnum.GetValues<Payment>().Contains(request.Payment))
            throw Refuse("PaymentNeeded", nameof(OrderRow.Payment), SalesTexts.PaymentNeeded);
        var lines = request.Lines ?? [];
        if (lines.Count is 0 or > MostLines || lines.DistinctBy(line => line.ProductId).Count() != lines.Count)
            throw Refuse("InvalidLines", nameof(OrderRow.Lines), SalesTexts.InvalidDraftLines, MostLines);
        foreach (var line in lines)
            ledger.QuantityOf(line.Quantity);

        var id = request.OrderId;
        OrderRow? before = null;
        var known = new List<Known>();
        if (id is not null)
        {
            // Reading for the log locks the order until the end.
            before = (OrderRow?)AuditLog.Read(connection, new OrderRow(), id.Value) ?? throw DataValidation.EntityNotFoundError(new OrderRow(), id.Value, texts);
            if (request.Version != connection.Query<int>("""SELECT "Version" FROM "Orders" WHERE "OrderId" = @id""", new { id }).Single())
                throw DataValidation.ConcurrencyConflictError(texts);
            if (before.Status != OrderStatus.New)
                throw Refuse("InvalidStep", nameof(OrderRow.Status), SalesTexts.OnlyDrafts);
            known = [.. connection.Query<Known>($"""
                SELECT l."OrderLineId", l."ProductId", l."Quantity" - l."Cancelled" AS "Quantity", l."Price", COALESCE({ProductName}, '') AS "Name"
                FROM "OrderLines" l LEFT JOIN "Products" p USING ("ProductId") WHERE l."OrderId" = @id ORDER BY l."OrderLineId"
                """, new { id })];
        }

        // Kept from being deleted while the order takes them.
        var goods = connection.Query<Goods>($"""
            SELECT "ProductId", {ProductName} AS "Name", "Status", "Price", "TaxRate" FROM "Products" p WHERE "ProductId" = ANY(@ids) ORDER BY "ProductId" FOR KEY SHARE
            """, new { ids = lines.Select(line => line.ProductId).ToArray() }).ToDictionary(one => one.ProductId);
        foreach (var line in lines)
        {
            if (!goods.TryGetValue(line.ProductId, out var product))
                throw Refuse("ProductDeleted", nameof(OrderRow.Lines), InventoryTexts.ProductDeleted);
            var agreed = known.Find(one => one.ProductId == line.ProductId);
            if (agreed is null && product.Status != ProductStatus.Active)
                throw Refuse("NotOnSale", nameof(OrderRow.Lines), SalesTexts.NotOnSale, product.Name);
            // What was agreed stays, also when the price of the product has changed since.
            if (agreed is not null)
                product.Price = agreed.Price;
        }
        var total = lines.Sum(line => WithTax(goods[line.ProductId].Price * line.Quantity, goods[line.ProductId].TaxRate));
        if (total > LargestTotal)
            throw Refuse("TotalTooLarge", nameof(OrderRow.Lines), SalesTexts.TotalTooLarge);

        var values = new { id, customer, email, language, payment = request.Payment, total, now = clock.GetUtcNow(), user = int.Parse(users.User!.GetIdentifier()!, CultureInfo.InvariantCulture) };
        if (id is null)
            id = connection.Query<int>("""
                INSERT INTO "Orders" ("CustomerName", "CustomerEmail", "CustomerLanguage", "OrderDate", "Payment", "Total", "InsertDate", "InsertUserId") VALUES (@customer, @email, @language, @now, @payment, @total, @now, @user) RETURNING "OrderId"
                """, values).Single();
        else
            connection.Execute("""
                UPDATE "Orders" SET "CustomerName" = @customer, "CustomerEmail" = @email, "CustomerLanguage" = @language, "Payment" = @payment, "Total" = @total, "UpdateDate" = @now, "UpdateUserId" = @user WHERE "OrderId" = @id
                """, values);
        // A part that was cancelled in the draft is gone once the draft is written again. An order from outside can name a product twice. The first line stays, with the whole quantity.
        foreach (var gone in known.Except(lines.Select(line => known.Find(one => one.ProductId == line.ProductId)).OfType<Known>()))
            connection.Execute("""DELETE FROM "OrderLines" WHERE "OrderLineId" = @line""", new { line = gone.OrderLineId });
        foreach (var line in lines)
        {
            var agreed = known.Find(one => one.ProductId == line.ProductId);
            var by = new { id, line = agreed?.OrderLineId, product = line.ProductId, quantity = line.Quantity, price = goods[line.ProductId].Price };
            connection.Execute(agreed is null
                ? """INSERT INTO "OrderLines" ("OrderId", "ProductId", "Quantity", "Price") VALUES (@id, @product, @quantity, @price)"""
                : """UPDATE "OrderLines" SET "Quantity" = @quantity, "Cancelled" = 0 WHERE "OrderLineId" = @line""", by);
        }

        var after = (OrderRow)AuditLog.Read(connection, new OrderRow(), id.Value)!;
        var changes = AuditLog.Compare(before, after).ToList();
        var (was, now) = (Shown(known.Select(one => (one.Name, one.Quantity))), Shown(lines.Select(line => (goods[line.ProductId].Name, line.Quantity))));
        if (was != now)
            changes.Add(new() { Field = nameof(AuditFieldTexts.OrderedGoods), Old = was.TrimToNull(), New = now });
        log.Write(connection, before is null ? AuditActions.Insert : AuditActions.Update, after, changes);
        HandledRequests.Remember(connection, request.RequestId!.Value, id.Value);
        return new() { OrderId = id.Value };
    }

    /// <summary>The tax of each line is rounded by itself, as on an invoice.</summary>
    private static decimal WithTax(decimal net, short rate) => net + decimal.Round(net * rate / 100, 2, MidpointRounding.AwayFromZero);

    private static string ProductName => CultureInfo.CurrentUICulture.TwoLetterISOLanguageName == "en" ? """COALESCE(p."EnglishName", p."ArabicName")""" : """p."ArabicName" """;

    private static string Shown(IEnumerable<(string Name, int Quantity)> lines) => string.Join(" | ", lines.Select(line => $"{line.Name} × {line.Quantity}"));

    private ValidationError Refuse(string code, string field, LocalText text, params object[] parts) => new(code, field, string.Format(CultureInfo.CurrentCulture, text.ToString(texts), parts));
}
