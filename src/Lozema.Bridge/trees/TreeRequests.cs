using Serenity.Services;

namespace Lozema.Bridge.Trees;

/// <summary>What <c>loadTree</c> of <c>@lozema/bridge/list-tree</c> asks a list service for. Without <see cref="Branch"/> and <see cref="Above"/> it is a list as any other, with the records of all levels.</summary>
public class TreeListRequest : ListRequest
{
    /// <summary>Only what stands directly in one branch.</summary>
    public TreeBranch? Branch { get; set; }

    /// <summary>Only the records above these ones, up to the first level. After a search they show where the found ones stand.</summary>
    public IReadOnlyList<long>? Above { get; set; }
}

/// <summary>One branch, or the first level.</summary>
public sealed class TreeBranch
{
    /// <summary>The key of the record at its top. Empty for the first level.</summary>
    public long? Of { get; set; }
}

/// <summary>A save request that can also say between which records of its branch the record goes.</summary>
public class TreeSaveRequest<TRow> : SaveRequest<TRow>
{
    public TreePlace? Place { get; set; }
}

/// <summary>Named by its neighbours, because a number would mean another place as soon as somebody else moves a record. Without both it is the end of the branch.</summary>
public sealed class TreePlace
{
    public long? After { get; set; }
    public long? Before { get; set; }
}
