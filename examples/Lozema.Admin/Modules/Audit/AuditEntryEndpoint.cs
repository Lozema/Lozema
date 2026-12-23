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

public sealed class AuditEntryListHandler(IRequestContext context) : SearchListHandler<AuditEntryRow>(context), IAuditEntryListHandler;
