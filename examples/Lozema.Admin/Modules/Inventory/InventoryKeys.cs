namespace Lozema.Admin.Inventory;

/// <summary>Counting, receiving and moving goods needs the right that changes the stock of a product: <c>ProductPermissions.Stock</c>.</summary>
[NestedPermissionKeys, DisplayText("المخزون")]
public static class InventoryPermissions
{
    [DescriptionText("عرض المخزون وحركاته")]
    public const string View = "Inventory:View";
    [DescriptionText("إضافة المستودعات وتعديلها"), ImplicitPermission(View)]
    public const string Warehouses = "Inventory:Warehouses";
}

/// <summary>What changed a quantity. Each has its own line in the ledger.</summary>
[EnumKey("Inventory.MovementKind")]
public abstract class MovementKind : StringEnum
{
    [DescriptionText("رصيد افتتاحي")]
    public const string Opening = "opening";
    [DescriptionText("استلام بضاعة")]
    public const string Receipt = "receipt";
    [DescriptionText("تصحيح بعد الجرد")]
    public const string Count = "count";
    [DescriptionText("نقل بين المستودعات")]
    public const string Transfer = "transfer";
    [DescriptionText("حجز لطلب")]
    public const string Reserve = "reserve";
    [DescriptionText("إلغاء حجز")]
    public const string Release = "release";
    [DescriptionText("شحن")]
    public const string Shipment = "shipment";
    [DescriptionText("مرتجع معتمد")]
    public const string Return = "return";
    /// <summary>The product was deleted with goods still on hand.</summary>
    [DescriptionText("حذف المنتج")]
    public const string Removed = "removed";
}

/// <summary>The words of stock, warehouses and movements. A page reads them as <c>Site.Inventory.*</c>.</summary>
[NestedLocalTexts(Prefix = "Site.Inventory.")]
public static class InventoryTexts
{
    public static readonly LocalText InvalidQuantity = "الكمية عدد صحيح من 1 إلى {0}.";
    public static readonly LocalText InvalidCount = "الكمية بعد الجرد عدد صحيح من 0 إلى {0}.";
    public static readonly LocalText NeedsReason = "اكتب السبب، بحد أقصى {0} حرف.";
    public static readonly LocalText NoSuchWarehouse = "المستودع غير موجود أو موقوف.";
    public static readonly LocalText StockChanged = "تغيّرت الكمية منذ عُرضت. هي الآن {0}. راجعها ثم احفظ مرة أخرى.";
    public static readonly LocalText BelowReserved = "{0} محجوز لطلبات، فلا يمكن أن تقل الكمية عنه.";
    public static readonly LocalText NotEnough = "المتاح من {0} هو {1} والمطلوب {2}.";
    public static readonly LocalText SameWarehouse = "اختر مستودعين مختلفين.";
    public static readonly LocalText NothingToChange = "الكمية هي نفسها، فلم يتغير شيء.";
    public static readonly LocalText InvalidWarehouseCode = "الرمز من 2 إلى 12 حرفًا لاتينيًا أو رقمًا أو شرطة، مثل RUH-1.";
    public static readonly LocalText WarehouseTaken = "يوجد مستودع بهذا الرمز أو الاسم.";
    public static readonly LocalText WarehouseInUse = "في المستودع بضاعة أو مرتجعات لم تكتمل. انقلها أو أكملها ثم أوقفه.";
    public static readonly LocalText DefaultStays = "المستودع الافتراضي لا يُوقف. اختر مستودعًا افتراضيًا آخر أولًا.";
    public static readonly LocalText ProductDeleted = "حُذف المنتج.";
    public static readonly LocalText RequestReused = "أُرسل هذا الطلب من قبل بمحتوى آخر. أعد تحميل الصفحة.";
}
