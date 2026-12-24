using Lozema.Admin.Host.Services;

namespace Lozema.Admin.Tasks;

public sealed class ProjectListRequest : ListRequest
{
    /// <summary>Null leaves the archive out, true shows only it.</summary>
    public bool? Archived { get; set; }
}

public interface IProjectListHandler : IListHandlerAsync<ProjectRow>
{
    TaskActor? Actor { get; set; }
    bool? Archived { get; set; }
}

/// <summary>Only the projects that the actor may see, with counts of the tasks in them that the actor may see.</summary>
public sealed class ProjectListHandler(IRequestContext context, TaskActors actors) : SearchListHandler<ProjectRow>(context), IProjectListHandler
{
    private static readonly ProjectRow.RowFields F = ProjectRow.Fields;

    public TaskActor? Actor { get; set; }
    public bool? Archived { get; set; }

    private TaskActor For => Actor ??= actors.Current;

    protected override bool HasSearchText => true;

    protected override string? MapFieldExpression(IField field, SqlQuery query) =>
        ReferenceEquals(field, F.Tasks) ? Count("") : ReferenceEquals(field, F.TasksDone) ? Count($"""AND x."State" = '{TaskState.Done}'""") : base.MapFieldExpression(field, query);

    private string Count(string more) => $"""
        (SELECT count(*)::int FROM "Tasks" x WHERE x."ProjectId" = T0."ProjectId" AND x."ArchivedDate" IS NULL AND x."State" <> '{TaskState.Cancelled}' {more} AND {TaskAccess.SeesTask(For, "x")})
        """;

    protected override async Task ApplyFiltersAsync(SqlQuery query, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(query);
        await base.ApplyFiltersAsync(query, cancellationToken);
        query.Where(TaskAccess.SeesProject(For, "T0")).Where($"""T0."ArchivedDate" IS {(Archived == true ? "NOT NULL" : "NULL")}""");
    }
}
