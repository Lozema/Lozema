using Lozema.Admin.Host.Services;
using Lozema.Admin.Sales;
using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Dashboard;

/// <summary>What the script of the page needs to know of the server, in the language of the reader.</summary>
public sealed class DashboardPageModel
{
    public required IReadOnlyDictionary<string, string> OrderStatuses { get; init; }
    public required IReadOnlyDictionary<string, string> StockStates { get; init; }
    /// <summary>The page leaves out the parts that the reader may not see. The services refuse them in any case.</summary>
    public bool MaySeeOrders { get; init; }
    public bool MaySeeProducts { get; init; }
}

[PageAuthorize(OrderPermissions.View + "|" + ProductPermissions.View)]
public sealed class DashboardPage(ITextLocalizer texts, IPermissionService permissions) : Controller
{
    [HttpGet("~/dashboard")]
    public IActionResult Index() => View("~/Modules/Dashboard/DashboardPage.cshtml", new DashboardPageModel
    {
        OrderStatuses = EnumNames.Of(typeof(OrderStatus), texts),
        StockStates = EnumNames.Of(typeof(StockStates), texts),
        MaySeeOrders = permissions.HasPermission(OrderPermissions.View),
        MaySeeProducts = permissions.HasPermission(ProductPermissions.View),
    });
}

/// <summary>The words of the page. It reads them as <c>Site.Dashboard.*</c>.</summary>
[NestedLocalTexts(Prefix = "Site.Dashboard.")]
public static class DashboardTexts
{
    public static readonly LocalText Title = "لوحة المعلومات";
    public static readonly LocalText Period = "الفترة حتى اليوم";
    public static readonly LocalText Days = "{0} يومًا";
    public static readonly LocalText Week = "7 أيام";
    public static readonly LocalText Year = "12 شهرًا";
    public static readonly LocalText Sales = "المبيعات شاملة الضريبة";
    public static readonly LocalText Orders = "عدد الطلبات";
    public static readonly LocalText Average = "متوسط الطلب";
    public static readonly LocalText Restock = "منتجات تحتاج توريدًا";
    public static readonly LocalText Before = "الفترة السابقة: {0}";
    public static readonly LocalText NotCounted = "الطلبات الملغاة غير محسوبة.";
    public static readonly LocalText LatestOrders = "أحدث الطلبات";
    public static readonly LocalText TopCategories = "أعلى الفئات مبيعًا";
    public static readonly LocalText BeforeTax = "قبل الضريبة";
    public static readonly LocalText AllOrders = "كل الطلبات";
    public static readonly LocalText AllProducts = "كل المنتجات";
    public static readonly LocalText NoOrders = "لا توجد طلبات بعد.";
    public static readonly LocalText NoSales = "لا توجد مبيعات في هذه الفترة.";
    public static readonly LocalText EnoughStock = "المخزون كافٍ لكل المنتجات النشطة.";
    public static readonly LocalText SalesOverTime = "المبيعات عبر الفترة";
    public static readonly LocalText ThisPeriod = "هذه الفترة";
    public static readonly LocalText PeriodBefore = "الفترة السابقة";
    public static readonly LocalText ChartSummary = "المبيعات {0} من {1} طلبًا، وفي الفترة السابقة {2}.";
    public static readonly LocalText Day = "اليوم";
    public static readonly LocalText WeekFrom = "الأسبوع من";
    public static readonly LocalText Month = "الشهر";
    public static readonly LocalText Longer = "عرض آخر 12 شهرًا";
    public static readonly LocalText Failed = "تعذر عرض هذا الجزء";
    public static readonly LocalText Again = "إعادة المحاولة";
}
