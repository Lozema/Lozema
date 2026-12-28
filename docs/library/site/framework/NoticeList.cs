using System.Data;
using Serenity.Data;
using Serenity.Services;

namespace Shop;

/// <summary>A button of a notice names a command. The server asks right and state again, and answers with what happened.</summary>
public static class DiscountNotices
{
    /// <param name="action">What the button carried, such as approve:12.</param>
    /// <param name="mayApprove">Asked now, not when the button was drawn.</param>
    public static string Act(IUnitOfWork uow, string? action, bool mayApprove)
    {
        ArgumentNullException.ThrowIfNull(uow);
        if (!mayApprove)
            throw new ValidationError("AccessDenied", null, "ليس لديك صلاحية الموافقة." /* You do not have the right to approve. */);
        if (action?.Split(':') is not ["approve", var number] || !int.TryParse(number, out var id))
            throw new ValidationError("EntityNotFound", null, "لم يعد هذا الإشعار متاحًا." /* This notice is no longer available. */);
        // One statement decides who was first.
        return uow.Connection.Execute("""UPDATE "Discounts" SET "State" = 'approved' WHERE "DiscountId" = @id AND "State" = 'waiting' """, new { id }) == 1
            ? "تمت الموافقة." /* Approved. */
            : "سبق اتخاذ هذا القرار، ولم يتغير شيء." /* Somebody decided this before. Nothing was changed. */;
    }
}
