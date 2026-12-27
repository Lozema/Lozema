namespace Lozema.Admin.Host.Identity;

/// <summary>What <see cref="AccountSetupFilter"/> does for pages and services, for addresses without a controller: they answer when the account is set up, and not before.</summary>
public sealed class AccountReadyFilter(IEnumerable<IAccountSetupRequirement> requirements) : IEndpointFilter
{
    public ValueTask<object?> InvokeAsync(EndpointFilterInvocationContext context, EndpointFilterDelegate next)
    {
        ArgumentNullException.ThrowIfNull(context);
        ArgumentNullException.ThrowIfNull(next);
        return requirements.Any(one => one.IsRequired(context.HttpContext.User)) ? new(Results.StatusCode(StatusCodes.Status403Forbidden)) : next(context);
    }
}
