using System.ComponentModel;
using System.ComponentModel.DataAnnotations;
using Lozema.AspNetCore.Metadata;

namespace Lozema.Admin.Sales;

/// <summary>What a person fills in on a draft, apart from its products. <see cref="OrderDrafts"/> alone writes it, so the row stays closed to every other save.</summary>
[FormScript(Key, Permission = OrderPermissions.Edit), BasedOnRow(typeof(OrderRow), CheckNames = true)]
public sealed class OrderDraftForm
{
    public const string Key = "Sales.OrderDraft";

    [Insertable(true), Updatable(true)]
    public string? CustomerName { get; set; }

    [Insertable(true), Updatable(true), EmailAddress, Hint("تصل إليه رسائل الطلب. إذا تركته فارغًا لا يُراسَل العميل.")]
    public string? CustomerEmail { get; set; }

    [Insertable(true), Updatable(true), DefaultValue("ar")]
    public string? CustomerLanguage { get; set; }

    [Insertable(true), Updatable(true), Placeholder("اختر طريقة الدفع")]
    public string? Payment { get; set; }

    [Insertable(true), Updatable(true), DecimalEditor(MinValue = "0", MaxValue = "999999999999.99"), Currency(SalesMoney.Currency), QuietLimits, Hint("على الطلب كله قبل الضريبة. يُوزع على المنتجات بنسبة أسعارها."), Required(false)]
    public decimal? Discount { get; set; }

    [Insertable(true), Updatable(true), DecimalEditor(MinValue = "0", MaxValue = "999999999999.99"), Currency(SalesMoney.Currency), QuietLimits, Required(false)]
    public decimal? Shipping { get; set; }
}
