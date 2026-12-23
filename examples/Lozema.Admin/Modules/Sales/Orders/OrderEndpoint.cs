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
}

public interface IOrderSaveHandler : ISaveHandlerAsync<OrderRow>;

/// <summary>
/// An order goes one step forward, or one back to undo. Before it is on its way it can be cancelled, and that is final. Nothing
/// happens to the stock and no customer is told: the approved page only describes that, and its rules are not decided.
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
