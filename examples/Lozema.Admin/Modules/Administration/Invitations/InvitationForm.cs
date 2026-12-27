using System.ComponentModel;
using System.ComponentModel.DataAnnotations;

namespace Lozema.Admin.Administration;

/// <summary>What is asked for an invitation, apart from the roles.</summary>
[FormScript("Administration.Invitation"), BasedOnRow(typeof(InvitationRow), CheckNames = true)]
public sealed class InvitationForm
{
    public string? DisplayName { get; set; }

    [EmailAddress]
    public string? Email { get; set; }

    /// <summary>The page begins with the language of whoever invites.</summary>
    [DefaultValue("ar")]
    public string? Language { get; set; }
}
