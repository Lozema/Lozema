using System.Data;
using Lozema.Admin.Host.Services;
using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Audit;

/// <summary>Reads the audit log, newest first. A day of the reader is sent as its two moments in UTC, as a filter on the time.</summary>
[Route("Services/Audit/AuditEntry/[action]")]
[ConnectionKey(typeof(AuditEntryRow)), ServiceAuthorize(typeof(AuditEntryRow))]
public sealed class AuditEntryEndpoint : ServiceEndpoint
{
    [HttpPost, AuthorizeList(typeof(AuditEntryRow))]
    public Task<ListResponse<AuditEntryRow>> List(IDbConnection connection, AuditListRequest request, [FromServices] IAuditEntryListHandler handler,
        CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(request);
        ArgumentNullException.ThrowIfNull(handler);
        handler.WithArchive = request.WithArchive;
        return handler.ListAsync(connection, request, cancellationToken);
    }

    [HttpPost, AuthorizeList(typeof(AuditEntryRow))]
    public Task<FileContentResult> Export(IUnitOfWork uow, AuditExportRequest request, [FromServices] IAuditEntryListHandler handler, [FromServices] ListExport export,
        [FromServices] AuditNamesReader reader, [FromServices] ITextLocalizer texts, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(export);
        ArgumentNullException.ThrowIfNull(reader);
        ArgumentNullException.ThrowIfNull(request);
        ArgumentNullException.ThrowIfNull(handler);
        handler.WithArchive = request.WithArchive;
        return export.WriteAsync(uow, request, handler, "audit-log", Columns(reader.Read(), texts), cancellationToken);
    }

    [HttpPost, AuthorizeList(typeof(AuditEntryRow))]
    public ExportColumnsResponse ExportColumns(ServiceRequest request, [FromServices] AuditNamesReader reader, [FromServices] ITextLocalizer texts)
    {
        ArgumentNullException.ThrowIfNull(reader);
        return ListExport.Describe(Columns(reader.Read(), texts));
    }

    private static List<ExportColumn<AuditEntryRow>> Columns(AuditNames names, ITextLocalizer texts)
    {
        var fields = AuditEntryRow.Fields;
        return
        [
            new(fields.Time, texts, entry => entry.Time),
            new(fields.Username, texts, entry => entry.Username ?? AuditTexts.Server.ToString(texts)),
            new(fields.Action, texts, entry => names.Actions.GetValueOrDefault(entry.Action!) ?? entry.Action),
            new(fields.RecordType, texts, entry => names.Types.GetValueOrDefault(entry.RecordType!)?.Name ?? entry.RecordType),
            new(fields.RecordId, texts, entry => entry.RecordId),
            new(fields.RecordName, texts, entry => entry.RecordName),
            new(AuditTexts.Change.ToString(texts), entry => string.Join("\n", (entry.Changes ?? []).Select(change => names.Describe(entry.RecordType!, change)))) { Id = nameof(AuditEntryRow.Changes) },
            new(fields.IPAddress, texts, entry => entry.IPAddress),
        ];
    }

    [HttpPost, AuthorizeList(typeof(AuditEntryRow))]
    public Task<AuditDaysResponse> CountByDay(IDbConnection connection, AuditDaysRequest request, [FromServices] IRequestContext context, [FromServices] AuditDays days,
        CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(days);
        return days.CountAsync(connection, request, new AuditEntryListHandler(context) { WithArchive = request?.WithArchive ?? false }, cancellationToken);
    }

    /// <summary>The people who have an entry, archived ones included, by name, for the filter.</summary>
    [HttpPost, AuthorizeList(typeof(AuditEntryRow))]
    public ListResponse<AuditPerson> People(IDbConnection connection, ServiceRequest request) => new()
    {
        Entities = [.. connection.Query<AuditPerson>("""
            SELECT u."UserId", u."Username" FROM "Users" u
            WHERE EXISTS (SELECT 1 FROM "AuditRecords" a WHERE a."UserId" = u."UserId") ORDER BY u."Username"
            """)],
    };
}

public sealed class AuditPerson
{
    public int UserId { get; set; }
    public string? Username { get; set; }
}

public sealed class AuditListRequest : ListRequest
{
    /// <summary>Also the entries older than 12 months. Without it only the daily log is searched.</summary>
    public bool WithArchive { get; set; }
}

public sealed class AuditExportRequest : ExportRequest
{
    public bool WithArchive { get; set; }
}

public interface IAuditEntryListHandler : IListHandlerAsync<AuditEntryRow>
{
    bool WithArchive { get; set; }
}

public sealed class AuditEntryListHandler(IRequestContext context) : SearchListHandler<AuditEntryRow>(context), IAuditEntryListHandler
{
    public bool WithArchive { get; set; }

    /// <summary>The view "AuditRecords" has the columns of the table, and the rows of both the daily log and the archive.</summary>
    protected override SqlQuery CreateQuery() => WithArchive
        ? new SqlQuery().Dialect(Connection.GetDialect()).From("\"AuditRecords\"", new Alias(0)).Into(Row)
        : base.CreateQuery();

    /// <summary>Of the daily log. In the archive each entry is searched as it is.</summary>
    protected override bool HasSearchText => !WithArchive;

    protected override string IsInSearchText(string pattern) => $"T0.\"AuditEntryId\" IN (SELECT \"AuditEntryId\" FROM \"AuditSearch\" WHERE \"SearchText\" LIKE {pattern})";

    /// <summary>The values before and after. What is stored is searched, so a status is found by its key and not by its name.</summary>
    protected override IEnumerable<string> OtherTexts => [$"lozema_audit_values({ToCriteria(AuditEntryRow.Fields.Changes).ToStringIgnoreParams()})"];
}
