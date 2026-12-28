using System.Text.Json;
using Lozema.AspNetCore.Metadata;
using Lozema.Admin.Host.Services;
using Lozema.Admin.Settings;
using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Inventory;

/// <summary>What the scripts of the pages need to know of the server, in the language of the reader.</summary>
public sealed class InventoryPageModel
{
    /// <summary>The columns of the list, as the row defines them.</summary>
    public JsonElement? List { get; init; }
    /// <summary>By number, also those that are not used any more: movements name them.</summary>
    public IReadOnlyDictionary<int, string>? Warehouses { get; init; }
    public SavedViewsResponse? Views { get; init; }
    public bool MayEdit { get; init; }
}

[PageAuthorize(InventoryPermissions.View)]
public sealed class InventoryPages(MetadataEngine metadata, IPermissionService permissions, ISqlConnections connections, SavedViews views) : Controller
{
    [HttpGet("~/stock-movements")]
    public IActionResult Movements()
    {
        using var connection = connections.NewFor<WarehouseRow>();
        var fields = WarehouseRow.Fields;
        var isEnglish = CultureInfo.CurrentUICulture.TwoLetterISOLanguageName == "en";
        return View("~/Modules/Inventory/MovementsPage.cshtml", new InventoryPageModel
        {
            List = metadata.List("Inventory.StockMovement").ForPage(),
            Warehouses = connection.List<WarehouseRow>(q => q.Select(fields.WarehouseId, fields.ArabicName, fields.EnglishName).OrderBy(fields.Code))
                .ToDictionary(one => one.WarehouseId!.Value, one => (isEnglish ? one.EnglishName : null) ?? one.ArabicName!),
            Views = views.Read(User, "movements"),
        });
    }

    [HttpGet("~/warehouses")]
    public IActionResult Warehouses() => View("~/Modules/Inventory/WarehousesPage.cshtml", new InventoryPageModel { MayEdit = permissions.HasPermission(InventoryPermissions.Warehouses) });
}
