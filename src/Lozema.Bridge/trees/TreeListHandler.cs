using Serenity.Data;
using Serenity.Services;

namespace Lozema.Bridge.Trees;

/// <summary>A list that gives one branch at a time, for <c>loadTree</c>. Its endpoint takes a <see cref="TreeListRequest"/>.</summary>
public abstract class TreeListHandler<TRow>(IRequestContext context) : ListRequestHandlerAsync<TRow>(context)
    where TRow : class, ITreeRow, new()
{
    protected override async Task ApplyFiltersAsync(SqlQuery query, CancellationToken cancellationToken = default)
    {
        await base.ApplyFiltersAsync(query, cancellationToken);
        TreeRows.KeepBranch(query, Row, Request);
    }
}
