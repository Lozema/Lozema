using System.Data;
using Lozema.Admin.Sales;

namespace Lozema.Admin.Tasks;

/// <summary>The refunds of the Core. Whoever has no access to the list of all refunds is led to the order.</summary>
public sealed class RefundRecords(ITextLocalizer texts) : ITaskRecordProvider
{
    private sealed class Found
    {
        public int Id { get; set; }
        public int OrderId { get; set; }
        public string Customer { get; set; } = "";
    }

    public string RecordType => RefundRow.Fields.RowIdentifier;
    public LocalText Name => RefundTexts.List;

    public IEnumerable<TaskRecord> Read(IDbConnection connection, TaskActor actor, IReadOnlyCollection<string> recordIds)
    {
        ArgumentNullException.ThrowIfNull(actor);
        if (!actor.Has(OrderPermissions.View))
            return [];
        var hasList = RefundsPage.Right.Split('|').Any(actor.Has);
        return connection.Query<Found>("""
            SELECT r."RefundId" AS "Id", r."OrderId", o."CustomerName" AS "Customer" FROM "OrderRefunds" r JOIN "Orders" o USING ("OrderId") WHERE r."RefundId" = ANY(@ids) ORDER BY r."RefundId"
            """, new { ids = ProductRecords.Numbers(recordIds) })
            .Select(one => new TaskRecord(RecordType, one.Id.ToString(CultureInfo.InvariantCulture), string.Format(CultureInfo.CurrentCulture, RefundTexts.Refund.ToString(texts), one.Id), one.Customer,
                hasList ? $"/refunds?refund={one.Id}" : $"/orders/{one.OrderId}", "history"));
    }
}
