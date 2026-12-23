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
    public Task<ListResponse<AuditEntryRow>> List(IDbConnection connection, ListRequest request, [FromServices] IAuditEntryListHandler handler,
        CancellationToken cancellationToken) => handler.ListAsync(connection, request, cancellationToken);

    [HttpPost, AuthorizeList(typeof(AuditEntryRow))]
    public Task<FileContentResult> Export(IUnitOfWork uow, ExportRequest request, [FromServices] IAuditEntryListHandler handler, [FromServices] ListExport export,
        [FromServices] AuditNamesReader reader, [FromServices] ITextLocalizer texts, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(export);
        ArgumentNullException.ThrowIfNull(reader);
        var fields = AuditEntryRow.Fields;
        var names = reader.Read();
        return export.WriteAsync(uow, request, handler, "audit-log",
        [
            new(fields.Time.GetTitle(texts), entry => entry.Time),
            new(fields.Username.GetTitle(texts), entry => entry.Username ?? AuditTexts.Server.ToString(texts)),
            new(fields.Action.GetTitle(texts), entry => names.Actions.GetValueOrDefault(entry.Action!) ?? entry.Action),
            new(fields.RecordType.GetTitle(texts), entry => names.Types.GetValueOrDefault(entry.RecordType!)?.Name ?? entry.RecordType),
            new(fields.RecordId.GetTitle(texts), entry => entry.RecordId),
            new(fields.RecordName.GetTitle(texts), entry => entry.RecordName),
            new(AuditTexts.Change.ToString(texts), entry => string.Join("\n", (entry.Changes ?? []).Select(change => names.Describe(entry.RecordType!, change)))),
            new(fields.IPAddress.GetTitle(texts), entry => entry.IPAddress),
        ], cancellationToken);
    }

    [HttpPost, AuthorizeList(typeof(AuditEntryRow))]
    public Task<AuditDaysResponse> CountByDay(IDbConnection connection, AuditDaysRequest request, [FromServices] IRequestContext context, [FromServices] AuditDays days,
        CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(days);
        return days.CountAsync(connection, request, new AuditEntryListHandler(context), cancellationToken);
    }

    /// <summary>The people who have an entry, by name, for the filter.</summary>
    [HttpPost, AuthorizeList(typeof(AuditEntryRow))]
    public ListResponse<AuditPerson> People(IDbConnection connection, ServiceRequest request) => new()
    {
        Entities = [.. connection.Query<AuditPerson>("""
            SELECT u."UserId", u."Username" FROM "Users" u
            WHERE EXISTS (SELECT 1 FROM "AuditEntries" a WHERE a."UserId" = u."UserId") ORDER BY u."Username"
            """)],
    };
}

public sealed class AuditPerson
{
    public int UserId { get; set; }
    public string? Username { get; set; }
}

public interface IAuditEntryListHandler : IListHandlerAsync<AuditEntryRow>;

public sealed class AuditEntryListHandler(IRequestContext context) : SearchListHandler<AuditEntryRow>(context), IAuditEntryListHandler
{
    /// <summary>The values before and after. What is stored is searched, so a status is found by its key and not by its name.</summary>
    protected override IEnumerable<string> OtherTexts => [$"lozema_audit_values({ToCriteria(AuditEntryRow.Fields.Changes).ToStringIgnoreParams()})"];
}
