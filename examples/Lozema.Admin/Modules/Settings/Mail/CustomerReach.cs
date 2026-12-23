namespace Lozema.Admin.Settings;

/// <summary>
/// Whether this server may write to customers: only the live one, whatever is set up on its pages. Every other server, such as staging,
/// keeps what is meant for a customer as held. There is no setting that opens it, so nobody opens it by accident.
/// </summary>
public sealed class CustomerReach(IHostEnvironment environment)
{
    public bool IsOpen => environment.IsProduction();
}
