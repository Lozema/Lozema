using System.Data;
using Microsoft.AspNetCore.Mvc;

namespace Lozema.Admin.Tasks;

/// <summary>Tasks without a date are the list of Task/List with "none" for its days.</summary>
[Route("Services/Tasks/Calendar/[action]")]
[ConnectionKey("Default"), ServiceAuthorize(TaskPermissions.View)]
public sealed class CalendarEndpoint(TaskActors actors, CalendarDesk calendar) : ServiceEndpoint
{
    [HttpPost]
    public CalendarResponse Read(IDbConnection connection, CalendarRequest request) => calendar.Read(connection, actors.Current, request);

    [HttpPost]
    public TaskSaveResponse Move(IUnitOfWork uow, CalendarMoveRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        calendar.Move(uow, actors.Current, request);
        var version = uow.Connection.Query<int>("SELECT \"Version\" FROM \"Tasks\" WHERE \"TaskId\" = @id", new { id = request.TaskId }).Single();
        return new() { TaskId = request.TaskId, Version = version };
    }
}
