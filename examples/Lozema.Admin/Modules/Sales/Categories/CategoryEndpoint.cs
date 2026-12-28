using System.Data;
using Lozema.Admin.Host.Services;
using Lozema.Bridge.Trees;
using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Sales;

/// <summary>Categories are read whole and searched in the page. There is no deleting: products name their category.</summary>
[Route("Services/Sales/Category/[action]")]
[ConnectionKey(typeof(CategoryRow)), ServiceAuthorize(typeof(CategoryRow))]
public sealed class CategoryEndpoint : ServiceEndpoint
{
    [HttpPost, AuthorizeCreate(typeof(CategoryRow))]
    public Task<SaveResponse> Create(IUnitOfWork uow, SaveRequest<CategoryRow> request, [FromServices] ICategorySaveHandler handler,
        CancellationToken cancellationToken) => handler.CreateAsync(uow, request, cancellationToken);

    [HttpPost, AuthorizeUpdate(typeof(CategoryRow))]
    public Task<SaveResponse> Update(IUnitOfWork uow, SaveRequest<CategoryRow> request, [FromServices] ICategorySaveHandler handler,
        CancellationToken cancellationToken) => handler.UpdateAsync(uow, request, cancellationToken);

    [HttpPost, AuthorizeList(typeof(CategoryRow))]
    public Task<ListResponse<CategoryRow>> List(IDbConnection connection, TreeListRequest request, [FromServices] ICategoryListHandler handler,
        CancellationToken cancellationToken) => handler.ListAsync(connection, request, cancellationToken);
}

public interface ICategorySaveHandler : ISaveHandlerAsync<CategoryRow>;

public sealed class CategorySaveHandler(IRequestContext context) : VersionedSaveHandler<CategoryRow>(context), ICategorySaveHandler
{
    /// <summary>With more a phone has no room left for the name.</summary>
    public const int MostLevels = 5;

    protected override async Task ValidateRequestAsync(CancellationToken cancellationToken = default)
    {
        await base.ValidateRequestAsync(cancellationToken);
        Row.EnglishName = Row.EnglishName.TrimToNull();
        var fields = CategoryRow.Fields;
        if (await Connection.ExistsAsync<CategoryRow>(fields.ArabicName == Row.ArabicName! & fields.CategoryId != (Row.CategoryId ?? 0), cancellationToken))
            throw Refuse("UniqueViolation", nameof(CategoryRow.ArabicName), SalesTexts.CategoryTaken);
        if (Row.ParentId is { } parent && (IsCreate || Old!.ParentId != parent))
            CheckPlace(parent);
    }

    /// <summary>One move at a time: two people could otherwise put two categories below each other.</summary>
    private void CheckPlace(int parent)
    {
        switch (TreeRows.ProblemAt(Connection, Row, Row.CategoryId, parent, MostLevels))
        {
            case TreeProblem.NoSuchParent: throw Refuse("NoSuchCategory", nameof(CategoryRow.ParentId), SalesTexts.NoSuchCategory);
            case TreeProblem.BelowItself: throw Refuse("BelowItself", nameof(CategoryRow.ParentId), SalesTexts.CategoryBelowItself);
            case TreeProblem.TooManyLevels: throw Refuse("TooManyLevels", nameof(CategoryRow.ParentId), SalesTexts.TooManyLevels, MostLevels);
        }
    }

    private ValidationError Refuse(string code, string field, LocalText text, params object[] values) =>
        new(code, field, string.Format(CultureInfo.CurrentCulture, text.ToString(Localizer), values));
}

public interface ICategoryListHandler : IListHandlerAsync<CategoryRow>;

public sealed class CategoryListHandler(IRequestContext context) : SearchListHandler<CategoryRow>(context), ICategoryListHandler
{
    /// <summary>The page reads all of them. Who asks for one branch gets only that.</summary>
    protected override async Task ApplyFiltersAsync(SqlQuery query, CancellationToken cancellationToken = default)
    {
        await base.ApplyFiltersAsync(query, cancellationToken);
        TreeRows.KeepBranch(query, Row, Request);
    }
}
