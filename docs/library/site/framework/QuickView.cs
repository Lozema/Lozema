using Serenity.Abstractions;
using Serenity.Services;

namespace Shop;

public sealed record QuickFact(string Label, string? Value);
public sealed record QuickAction(string Id, string Text, string? Variant = null);
public sealed record QuickRecord(string Title, string Href, IReadOnlyList<QuickFact> Facts, IReadOnlyList<QuickAction> Actions);

public static class OrderQuickView
{
    /// <summary>What a person may not see or do is not in the answer at all. The page cannot show it by mistake.</summary>
    public static QuickRecord Of(int orderId, decimal amount, decimal margin, bool isWaiting, IPermissionService rights)
    {
        ArgumentNullException.ThrowIfNull(rights);
        List<QuickFact> facts = [new("المبلغ" /* Amount */, amount.ToString("N2", System.Globalization.CultureInfo.InvariantCulture))];
        if (rights.HasPermission("Orders:Margin"))
            facts.Add(new("هامش الربح" /* Margin */, margin.ToString("P1", System.Globalization.CultureInfo.InvariantCulture)));
        List<QuickAction> actions = [];
        if (isWaiting && rights.HasPermission("Orders:Approve"))
            actions.Add(new($"approve:{orderId}", "موافقة" /* Approve */, "main"));
        return new($"الطلب {orderId}" /* Order */, $"/orders/{orderId}", facts, actions);
    }

    /// <summary>The same question again when the button is pressed: the right and the state may be gone since.</summary>
    public static void MayApprove(bool isWaiting, IPermissionService rights)
    {
        ArgumentNullException.ThrowIfNull(rights);
        if (!rights.HasPermission("Orders:Approve"))
            throw new ValidationError("AccessDenied", null, "ليس لديك صلاحية الموافقة." /* You do not have the right to approve. */);
        if (!isWaiting)
            throw new ValidationError("State", null, "سبق اتخاذ هذا القرار." /* This was decided before. */);
    }
}
