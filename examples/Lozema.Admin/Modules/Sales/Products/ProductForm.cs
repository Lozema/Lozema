using System.ComponentModel;
using System.ComponentModel.DataAnnotations;
using Lozema.AspNetCore.Metadata;
using Lozema.Admin.Inventory;

namespace Lozema.Admin.Sales;

/// <summary>What a person fills in on the page of a product. Names, lengths and rights come from the row; here stands what only the form knows. Every save of a product is held to it.</summary>
[FormScript("Sales.Product"), BasedOnRow(typeof(ProductRow), CheckNames = true)]
public sealed class ProductForm
{
    [MinLength(3), WrittenIn("ar")]
    public string? ArabicName { get; set; }

    [WrittenIn("en"), Hint("بدونه يظهر الاسم العربي.")]
    public string? EnglishName { get; set; }

    /// <summary>Small letters are let through, because the save makes them large.</summary>
    [Pattern(@"\s*[A-Za-z]{2}-[0-9]{3,6}\s*", "Site.Sales.InvalidCode"), Hint("حرفان لاتينيان ثم شرطة ثم 3 إلى 6 أرقام، مثل FU-1007.")]
    public string? Code { get; set; }

    [Placeholder("اختر فئة")]
    public int? CategoryId { get; set; }

    [Required]
    public string? Status { get; set; }

    public DateTime? AvailableSince { get; set; }

    [TextAreaEditor, Wide]
    public string? Note { get; set; }

    [DecimalEditor(MinValue = "0", MaxValue = "9999999999.99"), Currency("SAR"), QuietLimits]
    public decimal? Price { get; set; }

    [DecimalEditor(MinValue = "0", MaxValue = "9999999999.99"), Currency("SAR"), QuietLimits]
    public decimal? Cost { get; set; }

    [EnumEditor(typeof(TaxRate)), Required]
    public short? TaxRate { get; set; }

    [DefaultValue(0), IntegerEditor(MinValue = 0, MaxValue = StockLedger.Most), QuietLimits, Hint("تدخل المستودع الافتراضي. بعد الحفظ تتغير الكمية بالاستلام والجرد والنقل والطلبات.")]
    public int? OpeningStock { get; set; }

    [IntegerEditor(MinValue = 0, MaxValue = int.MaxValue), QuietLimits, Hint("يظهر تنبيه عندما تقل الكمية عنه.")]
    public int? LowStockLimit { get; set; }
}
