using System.ComponentModel.DataAnnotations;
using Lozema.AspNetCore.Metadata;
namespace Lozema.Admin.Administration;

/// <summary>The part of an account that is plain text. The password, the roles and the rights have controls and services of their own.</summary>
[FormScript("Administration.User"), BasedOnRow(typeof(UserRow), CheckNames = true)]
public sealed class UserForm
{
    public string? DisplayName { get; set; }

    [WrittenIn("en")]
    public string? Username { get; set; }

    [EmailAddress]
    public string? Email { get; set; }
}
