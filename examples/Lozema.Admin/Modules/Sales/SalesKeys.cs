namespace Lozema.Admin.Sales;

/// <summary>As on the approved product page: whoever edits needs a further right for prices, and one for stock.</summary>
[NestedPermissionKeys, DisplayText("المنتجات")]
public static class ProductPermissions
{
    [DescriptionText("عرض المنتجات")]
    public const string View = "Products:View";
    [DescriptionText("إضافة المنتجات وتعديلها"), ImplicitPermission(View)]
    public const string Edit = "Products:Edit";
    [DescriptionText("تغيير السعر والتكلفة والضريبة")]
    public const string Price = "Products:Price";
    [DescriptionText("تغيير المخزون وحد التنبيه")]
    public const string Stock = "Products:Stock";
    [DescriptionText("حذف المنتجات"), ImplicitPermission(View)]
    public const string Delete = "Products:Delete";
}

[NestedPermissionKeys, DisplayText("الطلبات")]
public static class OrderPermissions
{
    [DescriptionText("عرض الطلبات")]
    public const string View = "Orders:View";
    [DescriptionText("تغيير حالة الطلب"), ImplicitPermission(View)]
    public const string ChangeStatus = "Orders:ChangeStatus";
    [DescriptionText("إلغاء الطلبات"), ImplicitPermission(View)]
    public const string Cancel = "Orders:Cancel";
}

[EnumKey("Sales.ProductStatus")]
public abstract class ProductStatus : StringEnum
{
    [DescriptionText("مسودة")]
    public const string Draft = "draft";
    [DescriptionText("متاح للبيع")]
    public const string Active = "active";
    [DescriptionText("موقوف")]
    public const string Stopped = "stopped";
}

/// <summary>Worked out from the stock and its limit; it is not a column.</summary>
[EnumKey("Sales.StockState")]
public abstract class StockStates : StringEnum
{
    [DescriptionText("متوفر")]
    public const string Enough = "ok";
    [DescriptionText("أقل من الحد")]
    public const string Low = "low";
    [DescriptionText("نفد")]
    public const string Out = "out";
}

[EnumKey("Sales.OrderStatus")]
public abstract class OrderStatus : StringEnum
{
    [DescriptionText("جديد")]
    public const string New = "new";
    [DescriptionText("قيد التجهيز")]
    public const string Packing = "packing";
    [DescriptionText("في الطريق")]
    public const string Shipped = "shipped";
    [DescriptionText("مكتمل")]
    public const string Done = "done";
    [DescriptionText("ملغى")]
    public const string Cancelled = "cancelled";

    /// <summary>The steps of an order, in order.</summary>
    public static readonly string[] Steps = [New, Packing, Shipped, Done];
}

[EnumKey("Sales.Payment")]
public abstract class Payment : StringEnum
{
    [DescriptionText("بطاقة")]
    public const string Card = "card";
    [DescriptionText("تحويل بنكي")]
    public const string Transfer = "transfer";
    [DescriptionText("نقدًا عند التسليم")]
    public const string Cash = "cash";
}

[NestedLocalTexts(Prefix = "Site.Sales.")]
public static class SalesTexts
{
    public static readonly LocalText InvalidCode = "الرمز حرفان لاتينيان ثم شرطة ثم 3 إلى 6 أرقام، مثل FU-1007.";
    public static readonly LocalText CodeTaken = "رمز المنتج مستخدم من قبل.";
    public static readonly LocalText CategoryTaken = "توجد فئة بهذا الاسم.";
    public static readonly LocalText NoSuchCategory = "الفئة غير موجودة.";
    public static readonly LocalText NameTooShort = "الاسم 3 أحرف على الأقل.";
    public static readonly LocalText InvalidPrice = "السعر أكبر من صفر، وبخانتين عشريتين على الأكثر.";
    public static readonly LocalText InvalidCost = "التكلفة صفر أو أكثر، وبخانتين عشريتين على الأكثر.";
    public static readonly LocalText InvalidTax = "الضريبة 15% أو معفى.";
    public static readonly LocalText InvalidQuantity = "الكمية صفر أو أكثر.";
    public static readonly LocalText InOpenOrder = "المنتج مرتبط بطلب مفتوح.";
    public static readonly LocalText StatusChanged = "تغيّرت الحالة منذ آخر مرة عُرضت فيها.";
    public static readonly LocalText InvalidStep = "لا يمكن نقل الطلب إلى هذه الحالة.";
}
