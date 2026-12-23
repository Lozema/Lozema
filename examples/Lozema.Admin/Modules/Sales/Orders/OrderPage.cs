using System.Data;
using Lozema.Admin.Host.Services;
using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Sales;

/// <summary>What the scripts of the pages need to know of the server, in the language of the reader.</summary>
public sealed class OrderPageModel
{
    public int? OrderId { get; init; }
    public required IReadOnlyDictionary<string, string> Statuses { get; init; }
    public required IReadOnlyDictionary<string, string> Payments { get; init; }
    /// <summary>The page hides what the reader may not do. The service refuses it in any case.</summary>
    public bool MayChange { get; init; }
    public bool MayCancel { get; init; }
}

[PageAuthorize(OrderPermissions.View)]
public sealed class OrderPage(ITextLocalizer texts, IPermissionService permissions, ISqlConnections connections) : Controller
{
    [HttpGet("~/orders")]
    public IActionResult Index() => View("~/Modules/Sales/Orders/OrdersPage.cshtml", Model(null));

    [HttpGet("~/orders/{id:int}")]
    public IActionResult Details(int id)
    {
        using var connection = connections.NewFor<OrderRow>();
        return connection.Exists<OrderRow>(OrderRow.Fields.OrderId == id) ? View("~/Modules/Sales/Orders/OrderPage.cshtml", Model(id)) : NotFound();
    }

    private OrderPageModel Model(int? id) => new()
    {
        OrderId = id,
        Statuses = EnumNames.Of(typeof(OrderStatus), texts),
        Payments = EnumNames.Of(typeof(Payment), texts),
        MayChange = permissions.HasPermission(OrderPermissions.ChangeStatus),
        MayCancel = permissions.HasPermission(OrderPermissions.Cancel),
    };
}
