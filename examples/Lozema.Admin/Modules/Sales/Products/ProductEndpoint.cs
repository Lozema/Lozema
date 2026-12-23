using System.Data;
using Lozema.Admin.Host.Services;
using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Sales;

[Route("Services/Sales/Product/[action]")]
[ConnectionKey(typeof(ProductRow)), ServiceAuthorize(typeof(ProductRow))]
public sealed class ProductEndpoint : ServiceEndpoint
{
    [HttpPost, AuthorizeCreate(typeof(ProductRow))]
    public Task<SaveResponse> Create(IUnitOfWork uow, SaveRequest<ProductRow> request, [FromServices] IProductSaveHandler handler,
        CancellationToken cancellationToken) => handler.CreateAsync(uow, request, cancellationToken);

    /// <summary>Needs the Version that the product was read with.</summary>
    [HttpPost, AuthorizeUpdate(typeof(ProductRow))]
    public Task<SaveResponse> Update(IUnitOfWork uow, SaveRequest<ProductRow> request, [FromServices] IProductSaveHandler handler,
        CancellationToken cancellationToken) => handler.UpdateAsync(uow, request, cancellationToken);

    [HttpPost, AuthorizeUpdate(typeof(ProductRow))]
    public Task<ProductStatusResponse> SetStatus(IUnitOfWork uow, ProductStatusRequest request, [FromServices] ProductBulk bulk,
        CancellationToken cancellationToken) => bulk.SetStatusAsync(uow, request, cancellationToken);

    /// <summary>Deletes one product or several.</summary>
    [HttpPost, AuthorizeDelete(typeof(ProductRow))]
    public Task<ProductDeleteResponse> Delete(IUnitOfWork uow, ProductDeleteRequest request, [FromServices] ProductBulk bulk,
        CancellationToken cancellationToken) => bulk.DeleteAsync(uow, request, cancellationToken);

    [HttpPost, AuthorizeRetrieve(typeof(ProductRow))]
    public Task<RetrieveResponse<ProductRow>> Retrieve(IDbConnection connection, RetrieveRequest request, [FromServices] IProductRetrieveHandler handler,
        CancellationToken cancellationToken) => handler.RetrieveAsync(connection, request, cancellationToken);

    [HttpPost, AuthorizeList(typeof(ProductRow))]
    public Task<ListResponse<ProductRow>> List(IDbConnection connection, ListRequest request, [FromServices] IProductListHandler handler,
        CancellationToken cancellationToken) => handler.ListAsync(connection, request, cancellationToken);
}

public interface IProductRetrieveHandler : IRetrieveHandlerAsync<ProductRow>;

public sealed class ProductRetrieveHandler(IRequestContext context) : RetrieveRequestHandlerAsync<ProductRow>(context), IProductRetrieveHandler;

public interface IProductListHandler : IListHandlerAsync<ProductRow>;

public sealed class ProductListHandler(IRequestContext context) : SearchListHandler<ProductRow>(context), IProductListHandler;
