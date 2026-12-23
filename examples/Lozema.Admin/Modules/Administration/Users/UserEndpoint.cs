using System.Data;
using Lozema.Admin.Host.Identity;
using Lozema.Admin.Host.Services;
using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Administration;

/// <summary>Reads, adds and changes people. There is no way to delete them.</summary>
[Route("Services/Administration/User/[action]")]
[ConnectionKey(typeof(UserRow)), ServiceAuthorize(typeof(UserRow))]
public sealed class UserEndpoint : ServiceEndpoint
{
    [HttpPost, AuthorizeCreate(typeof(UserRow)), RequiresRecentPassword]
    public Task<SaveResponse> Create(IUnitOfWork uow, SaveRequest<UserRow> request, [FromServices] IUserSaveHandler handler,
        CancellationToken cancellationToken) => handler.CreateAsync(uow, request, cancellationToken);

    [HttpPost, AuthorizeUpdate(typeof(UserRow)), RequiresRecentPassword]
    public Task<SaveResponse> Update(IUnitOfWork uow, SaveRequest<UserRow> request, [FromServices] IUserSaveHandler handler,
        CancellationToken cancellationToken) => handler.UpdateAsync(uow, request, cancellationToken);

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
