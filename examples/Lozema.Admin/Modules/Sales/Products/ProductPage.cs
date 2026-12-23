using Lozema.Admin.Host.Services;
using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Sales;

/// <summary>What the script of the page needs to know of the server, in the language of the reader.</summary>
public sealed class ProductPageModel
{
    public required IReadOnlyDictionary<string, string> Statuses { get; init; }
    public required IReadOnlyDictionary<string, string> StockStates { get; init; }
    /// <summary>The page hides what the reader may not do. The service refuses it in any case.</summary>
    public bool MayEdit { get; init; }
    public bool MayDelete { get; init; }
}

[PageAuthorize(ProductPermissions.View)]
public sealed class ProductPage(ITextLocalizer texts, IPermissionService permissions) : Controller
{
    [HttpGet("~/products")]
    public IActionResult Index() => View("~/Modules/Sales/Products/ProductsPage.cshtml", new ProductPageModel
    {
        Statuses = EnumNames.Of(typeof(ProductStatus), texts),
        StockStates = EnumNames.Of(typeof(StockStates), texts),
        MayEdit = permissions.HasPermission(ProductPermissions.Edit),
        MayDelete = permissions.HasPermission(ProductPermissions.Delete),
    });
}
