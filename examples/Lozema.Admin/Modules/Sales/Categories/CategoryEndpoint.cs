using System.Data;
using Lozema.Admin.Host.Services;
using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Sales;

/// <summary>Reads categories, and adds one from the product page. Changing and deleting them has no page yet and no service.</summary>
[Route("Services/Sales/Category/[action]")]
[ConnectionKey(typeof(CategoryRow)), ServiceAuthorize(typeof(CategoryRow))]
public sealed class CategoryEndpoint : ServiceEndpoint
{
    [HttpPost, AuthorizeCreate(typeof(CategoryRow))]
    public Task<SaveResponse> Create(IUnitOfWork uow, SaveRequest<CategoryRow> request, [FromServices] ICategorySaveHandler handler,
        CancellationToken cancellationToken) => handler.CreateAsync(uow, request, cancellationToken);

    [HttpPost, AuthorizeList(typeof(CategoryRow))]
    public Task<ListResponse<CategoryRow>> List(IDbConnection connection, ListRequest request, [FromServices] ICategoryListHandler handler,
        CancellationToken cancellationToken) => handler.ListAsync(connection, request, cancellationToken);
}

public interface ICategorySaveHandler : ISaveHandlerAsync<CategoryRow>;

public sealed class CategorySaveHandler(IRequestContext context) : SaveRequestHandlerAsync<CategoryRow>(context), ICategorySaveHandler
{
    protected override async Task ValidateRequestAsync(CancellationToken cancellationToken = default)
    {
        await base.ValidateRequestAsync(cancellationToken);
        Row.EnglishName = Row.EnglishName.TrimToNull();
        if (await Connection.ExistsAsync<CategoryRow>(CategoryRow.Fields.ArabicName == Row.ArabicName!, cancellationToken))
            throw new ValidationError("UniqueViolation", nameof(CategoryRow.ArabicName), SalesTexts.CategoryTaken.ToString(Localizer));
    }
}

public interface ICategoryListHandler : IListHandlerAsync<CategoryRow>;

public sealed class CategoryListHandler(IRequestContext context) : SearchListHandler<CategoryRow>(context), ICategoryListHandler;
