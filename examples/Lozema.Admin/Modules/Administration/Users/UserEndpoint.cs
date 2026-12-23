using System.Data;
using Lozema.Admin.Host.Services;
using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Administration;

/// <summary>Reads people. Adding and changing them comes with task AD-02.3.</summary>
[Route("Services/Administration/User/[action]")]
[ConnectionKey(typeof(UserRow)), ServiceAuthorize(typeof(UserRow))]
public sealed class UserEndpoint : ServiceEndpoint
{
    [HttpPost, AuthorizeList(typeof(UserRow))]
    public Task<ListResponse<UserRow>> List(IDbConnection connection, ListRequest request, [FromServices] IUserListHandler handler,
        CancellationToken cancellationToken) => handler.ListAsync(connection, request, cancellationToken);

    [HttpPost, AuthorizeRetrieve(typeof(UserRow))]
    public Task<RetrieveResponse<UserRow>> Retrieve(IDbConnection connection, RetrieveRequest request, [FromServices] IUserRetrieveHandler handler,
        CancellationToken cancellationToken) => handler.RetrieveAsync(connection, request, cancellationToken);
}

public interface IUserListHandler : IListHandlerAsync<UserRow>;

public sealed class UserListHandler(IRequestContext context) : SearchListHandler<UserRow>(context), IUserListHandler;

public interface IUserRetrieveHandler : IRetrieveHandlerAsync<UserRow>;

public sealed class UserRetrieveHandler(IRequestContext context) : RetrieveRequestHandlerAsync<UserRow>(context), IUserRetrieveHandler;
