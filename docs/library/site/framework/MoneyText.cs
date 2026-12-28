using Serenity.ComponentModel;

namespace Shop;

/// <summary>The amount and its currency are two fields of the record. A column of the grid shows both with `moneyElement`.</summary>
[ColumnsScript("Shop.PurchaseOrder")]
public class PurchaseOrderColumns
{
    [DisplayText("الرقم" /* Number */)]
    public string OrderNumber { get; set; } = "";

    [DisplayText("المبلغ" /* Amount */), AlignRight]
    public decimal? Amount { get; set; }

    /// <summary>The ISO code, such as SAR. The list sends it along, but gives it no column of its own.</summary>
    [Hidden]
    public string Currency { get; set; } = "";
}
