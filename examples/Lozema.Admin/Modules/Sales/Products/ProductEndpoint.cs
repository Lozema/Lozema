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

    [HttpPost, AuthorizeList(typeof(ProductRow))]
    public Task<FileContentResult> Export(IUnitOfWork uow, ExportRequest request, [FromServices] IProductListHandler handler, [FromServices] ListExport export,
        [FromServices] ITextLocalizer texts, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(export);
        var fields = ProductRow.Fields;
        var isEnglish = CultureInfo.CurrentUICulture.TwoLetterISOLanguageName == "en";
        var (statuses, stocks) = (EnumNames.Of(typeof(ProductStatus), texts), EnumNames.Of(typeof(StockStates), texts));
        return export.WriteAsync(uow, request, handler, "products",
        [
            new(fields.Code.GetTitle(texts), product => product.Code),
            new(fields.ArabicName.GetTitle(texts), product => product.ArabicName),
            new(fields.EnglishName.GetTitle(texts), product => product.EnglishName),
            new(fields.CategoryId.GetTitle(texts), product => (isEnglish ? product.CategoryEnglishName : null) ?? product.CategoryArabicName),
            new(fields.Status.GetTitle(texts), product => statuses[product.Status!]),
            new(fields.Price.GetTitle(texts), product => product.Price),
            new(fields.Cost.GetTitle(texts), product => product.Cost),
            new($"{fields.TaxRate.GetTitle(texts)} %", product => product.TaxRate),
            new(fields.Stock.GetTitle(texts), product => product.Stock),
            new(fields.Reserved.GetTitle(texts), product => product.Reserved),
            new(fields.Available.GetTitle(texts), product => product.Available),
            new(fields.LowStockLimit.GetTitle(texts), product => product.LowStockLimit),
            new(fields.StockState.GetTitle(texts), product => stocks[product.StockState!]),
            new(fields.LastChanged.GetTitle(texts), product => product.LastChanged),
        ], cancellationToken);
    }

    /// <summary>Reads the file and keeps it for the next request. Nothing is saved.</summary>
    [HttpPost, AuthorizeUpdate(typeof(ProductRow)), RequestSizeLimit(ImportFile.Largest + 100_000)]
    public ProductImportSource ReadImport(IFormFile file, [FromServices] ProductImport import)
    {
        ArgumentNullException.ThrowIfNull(file);
        ArgumentNullException.ThrowIfNull(import);
        using var content = new MemoryStream((int)file.Length);
        file.CopyTo(content);
        return import.Read(content.ToArray());
    }

    /// <summary>Checks the rows, or saves the good ones.</summary>
    [HttpPost, AuthorizeUpdate(typeof(ProductRow))]
    public Task<ProductImportResponse> Import(IUnitOfWork uow, ProductImportRequest request, [FromServices] ProductImport import, CancellationToken cancellationToken) =>
        import.RunAsync(uow, request, cancellationToken);
}

public interface IProductRetrieveHandler : IRetrieveHandlerAsync<ProductRow>;

public sealed class ProductRetrieveHandler(IRequestContext context) : RetrieveRequestHandlerAsync<ProductRow>(context), IProductRetrieveHandler;

public interface IProductListHandler : IListHandlerAsync<ProductRow>;

public sealed class ProductListHandler(IRequestContext context) : SearchListHandler<ProductRow>(context), IProductListHandler
{
    protected override bool HasSearchText => true;

    protected override IReadOnlyList<Together> AllTogether { get; } =
    [
        new("allStock", """SELECT "ProductId", sum("OnHand") AS "OnHand", sum("Reserved") AS "Reserved" FROM "WarehouseStock" GROUP BY "ProductId" """, "\"ProductId\"",
            new Dictionary<string, string>
            {
                [nameof(ProductRow.Stock)] = ProductRow.OnHandIn("allStock"),
                [nameof(ProductRow.Reserved)] = ProductRow.ReservedIn("allStock"),
                [nameof(ProductRow.Available)] = ProductRow.AvailableIn("allStock"),
                [nameof(ProductRow.StockState)] = ProductRow.StockStateOf(ProductRow.AvailableIn("allStock")),
            }),
    ];
}
