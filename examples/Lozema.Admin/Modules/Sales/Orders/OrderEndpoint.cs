using System.Data;
using Lozema.Admin.Host.Services;
using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Sales;

[Route("Services/Sales/Order/[action]")]
[ConnectionKey(typeof(OrderRow)), ServiceAuthorize(typeof(OrderRow))]
public sealed class OrderEndpoint : ServiceEndpoint
{
    /// <summary>Changes the status. Needs the Version that the order was read with.</summary>
    [HttpPost, AuthorizeUpdate(typeof(OrderRow))]
    public Task<SaveResponse> Update(IUnitOfWork uow, SaveRequest<OrderRow> request, [FromServices] IOrderSaveHandler handler,
        CancellationToken cancellationToken) => handler.UpdateAsync(uow, request, cancellationToken);

    [HttpPost, AuthorizeRetrieve(typeof(OrderRow))]
    public Task<RetrieveResponse<OrderRow>> Retrieve(IDbConnection connection, RetrieveRequest request, [FromServices] IOrderRetrieveHandler handler,
        CancellationToken cancellationToken) => handler.RetrieveAsync(connection, request, cancellationToken);

    [HttpPost, AuthorizeList(typeof(OrderRow))]
    public Task<ListResponse<OrderRow>> List(IDbConnection connection, ListRequest request, [FromServices] IOrderListHandler handler,
        CancellationToken cancellationToken) => handler.ListAsync(connection, request, cancellationToken);

    [HttpPost, AuthorizeList(typeof(OrderRow))]
    public Task<FileContentResult> Export(IUnitOfWork uow, ExportRequest request, [FromServices] IOrderListHandler handler, [FromServices] ListExport export,
        [FromServices] ITextLocalizer texts, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(export);
        var fields = OrderRow.Fields;
        var (statuses, payments) = (EnumNames.Of(typeof(OrderStatus), texts), EnumNames.Of(typeof(Payment), texts));
        return export.WriteAsync(uow, request, handler, "orders",
        [
            new(fields.OrderId.GetTitle(texts), order => order.OrderId),
            new(fields.CustomerName.GetTitle(texts), order => order.CustomerName),
            new(fields.OrderDate.GetTitle(texts), order => order.OrderDate),
            new(fields.LineCount.GetTitle(texts), order => order.LineCount),
            new(fields.Status.GetTitle(texts), order => statuses[order.Status!]),
            new(fields.Payment.GetTitle(texts), order => payments[order.Payment!]),
            new(fields.Total.GetTitle(texts), order => order.Total),
        ], cancellationToken);
    }

    /// <summary>What all orders of a list come to together, on every page of it. The handler of the list builds the query, so both hold the same orders.</summary>
    [HttpPost, AuthorizeList(typeof(OrderRow))]
    public async Task<OrderSumResponse> Sum(IDbConnection connection, ListRequest request, [FromServices] IRequestContext context, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(request);
        var query = await new OrderListHandler(context).CaptureQueryAsync(connection, new ListRequest
        {
            ContainsText = request.ContainsText,
            EqualityFilter = request.EqualityFilter,
            Criteria = request.Criteria,
            ColumnSelection = ColumnSelection.KeyOnly,
            IncludeColumns = [nameof(OrderRow.Total)],
        }, cancellationToken);
        return new() { Total = connection.Query<decimal>($"""SELECT COALESCE(sum(q."Total"), 0) FROM ({query}) q""", query.Params).Single() };
    }

    /// <summary>How many orders have each status, for the tabs above the list. The search and the dates do not change them.</summary>
    [HttpPost, AuthorizeList(typeof(OrderRow))]
    public OrderCountsResponse CountByStatus(IDbConnection connection)
    {
        var found = connection.Query<OrderCount>("""SELECT "Status", count(*)::int AS "Orders" FROM "Orders" GROUP BY "Status" """).ToDictionary(count => count.Status!);
        return new() { Counts = [.. StringEnum.GetValues<OrderStatus>().Select(status => found.GetValueOrDefault(status) ?? new() { Status = status })] };
    }
}

public sealed class OrderSumResponse : ServiceResponse
{
    public required decimal Total { get; init; }
}

public sealed class OrderCount
{
    public string? Status { get; set; }
    public int Orders { get; set; }
}

public sealed class OrderCountsResponse : ServiceResponse
{
    /// <summary>Every status in its order, also those without orders.</summary>
    public required IReadOnlyList<OrderCount> Counts { get; init; }
    public int All => Counts.Sum(count => count.Orders);
}

public interface IOrderSaveHandler : ISaveHandlerAsync<OrderRow>;

/// <summary>
/// An order goes one step forward, or one back to undo. Before it is on its way it can be cancelled, and that is final. Nothing
/// happens to the stock and no customer is told. That is the safe state until the owner decides (approval-checklist.md).
/// </summary>
public sealed class OrderSaveHandler(IRequestContext context) : VersionedSaveHandler<OrderRow>(context), IOrderSaveHandler
{
    protected override async Task ValidateRequestAsync(CancellationToken cancellationToken = default)
    {
        // A step is only right from the status that was seen, so there is no way to overwrite.
        Request.IgnoreConcurrencyVersion = false;
        await base.ValidateRequestAsync(cancellationToken);
        if (Row.Status == Old!.Status)
            return;
        var cancel = Row.Status == OrderStatus.Cancelled;
        Permissions.ValidatePermission(cancel ? OrderPermissions.Cancel : OrderPermissions.ChangeStatus, Localizer);
        var from = Array.IndexOf(OrderStatus.Steps, Old.Status);
        var allowed = cancel ? Old.Status is OrderStatus.New or OrderStatus.Packing
            : from >= 0 && Math.Abs(Array.IndexOf(OrderStatus.Steps, Row.Status) - from) == 1;
        if (!allowed)
            throw new ValidationError("InvalidStep", nameof(OrderRow.Status), SalesTexts.InvalidStep.ToString(Localizer));
    }
}

public interface IOrderRetrieveHandler : IRetrieveHandlerAsync<OrderRow>;

public sealed class OrderRetrieveHandler(IRequestContext context) : RetrieveRequestHandlerAsync<OrderRow>(context), IOrderRetrieveHandler
{
    protected override async Task OnReturnAsync(CancellationToken cancellationToken = default)
    {
        await base.OnReturnAsync(cancellationToken);
        var fields = OrderLineRow.Fields;
        Row.Lines = await Connection.ListAsync<OrderLineRow>(query => query.SelectTableFields()
            .Select(fields.ProductArabicName, fields.ProductEnglishName)
            .Where(fields.OrderId == Row.OrderId!.Value).OrderBy(fields.OrderLineId), cancellationToken);
    }
}

public interface IOrderListHandler : IListHandlerAsync<OrderRow>;

public sealed class OrderListHandler(IRequestContext context) : SearchListHandler<OrderRow>(context), IOrderListHandler;
