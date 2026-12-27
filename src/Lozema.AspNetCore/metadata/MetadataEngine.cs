using System.Collections.Concurrent;
using System.Text.Json.Nodes;

namespace Lozema.AspNetCore.Metadata;

/// <summary>
/// Gives forms and lists, as C# defines them, to any page: for one person, in one language, in one versioned form. It knows no framework: <see cref="IMetadataAdapter"/>
/// brings the definitions. Rights, texts and checks are applied here, so they are the same for every adapter.
/// </summary>
/// <param name="adapters">Asked in their order. The first one that has a key answers for it.</param>
public sealed class MetadataEngine(IEnumerable<IMetadataAdapter> adapters)
{
    /// <summary>The version of the contract. It grows when a page that reads the older one would draw something wrong. New optional parts do not change it.</summary>
    public const int Version = 1;

    private readonly IMetadataAdapter[] adapters = [.. adapters];
    private readonly ConcurrentDictionary<(MetadataKind Kind, string Key), Known> known = new();

    private sealed record Known(IMetadataAdapter Adapter, DefinedData Data);

    /// <summary>A form as this person may see it. Null when there is none, and also when the person may not open it: an answer tells no difference.</summary>
    public DescribedData? Form(string key) => Read(MetadataKind.Form, key);

    /// <summary>The columns of a list as this person may see them. Null as for a form.</summary>
    public DescribedData? List(string key) => Read(MetadataKind.List, key);

    /// <summary>All that this person may open.</summary>
    public DescribedNames Names() => new(Version, NamesOf(MetadataKind.Form), NamesOf(MetadataKind.List));

    /// <summary>Whether somebody defined it, for the server itself. It says nothing about who may open it, so do not pass it on to a page.</summary>
    public bool IsDefined(MetadataKind kind, string key) => Find(kind, key) is not null;

    /// <summary>
    /// What stands in the way of saving these values, whatever the page did before it sent them. It finds what this person may not change, what does not exist, and what
    /// breaks a limit. Rules that need the database stay with the service that saves.
    /// </summary>
    /// <param name="key">The form.</param>
    /// <param name="values">By the names of the fields. For a record that exists, those that change are enough.</param>
    /// <param name="isNew">Whether the record is a new one. Then what is required and not there is a problem too.</param>
    /// <returns>One problem for each field at most. For a form that this person may not open, one without a name.</returns>
    public IReadOnlyList<FormProblem> Check(string key, JsonObject values, bool isNew)
    {
        ArgumentNullException.ThrowIfNull(values);
        if (Form(key) is not { } form || (form.Rights is { } rights && !(isNew ? rights.Create : rights.Change)))
            return [new("", FormProblemKind.NotAllowed)];
        var fields = form.Fields.ToDictionary(field => field.Name, StringComparer.Ordinal);
        var refused = values.Select(one => one.Key).Where(name => name != form.IdField && !(fields.TryGetValue(name, out var field) && field.MayChange(isNew)));
        var sent = isNew ? form : form with { Fields = [.. form.Fields.Where(field => values.ContainsKey(field.Name))] };
        return [.. refused.Select(name => new FormProblem(name, FormProblemKind.NotAllowed)), .. FormChecks.Find(sent, values, isNew)];
    }

    /// <summary>
    /// The limits alone, for a service that has checked the rights itself, or that saves for the system: what is required, how long, how large. Fields that are not sent
    /// are not looked at. Empty when nobody defined the form.
    /// </summary>
    public IReadOnlyList<FormProblem> CheckLimits(string key, JsonObject values)
    {
        ArgumentNullException.ThrowIfNull(key);
        ArgumentNullException.ThrowIfNull(values);
        return Find(MetadataKind.Form, key) is not { } found ? []
            : FormChecks.Find(found.Data.Shape with { Fields = [.. found.Data.Fields.Select(one => one.Shape with { ReadOnly = false, Choices = one.Choices?.Invoke() ?? one.Shape.Choices }).Where(one => values.ContainsKey(one.Name))] }, values);
    }

    private List<DescribedName> NamesOf(MetadataKind kind) =>
        [.. adapters.SelectMany(one => one.Keys(kind)).Distinct(StringComparer.Ordinal).Order(StringComparer.Ordinal)
            .Select(key => Find(kind, key)).OfType<Known>().Where(MayOpen).Select(one => new DescribedName(one.Data.Shape.Key) { Label = TextOf(one.Adapter, one.Data.Shape.Label) })];

    private DescribedData? Read(MetadataKind kind, string key)
    {
        ArgumentNullException.ThrowIfNull(key);
        if (Find(kind, key) is not { } found || !MayOpen(found))
            return null;
        var (adapter, data) = found;
        var rights = data.Rights is { } given ? new DescribedRights(May(adapter, given.Create), May(adapter, given.Change), May(adapter, given.Remove)) : null;
        return data.Shape with
        {
            Version = Version,
            Label = TextOf(adapter, data.Shape.Label),
            Rights = rights,
            Fields = [.. data.Fields.Where(field => MaySee(adapter, field.ReadRight)).Select(field => For(adapter, field, rights))],
        };
    }

    /// <summary>A key that nobody defined is not remembered, or anybody could fill the memory with made-up ones.</summary>
    private Known? Find(MetadataKind kind, string key)
    {
        if (known.TryGetValue((kind, key), out var before))
            return before;
        foreach (var adapter in adapters)
        {
            if (adapter.Find(kind, key) is { } data)
                return known.GetOrAdd((kind, key), new Known(adapter, data));
        }
        return null;
    }

    private static bool MayOpen(Known one) => May(one.Adapter, one.Data.ReadRight);

    private static bool May(IMetadataAdapter adapter, string? right) => !string.IsNullOrEmpty(right) && adapter.HasRight(right);

    private static bool MaySee(IMetadataAdapter adapter, string? right) => string.IsNullOrEmpty(right) || adapter.HasRight(right);

    private static DescribedField For(IMetadataAdapter adapter, DefinedField field, DescribedRights? rights)
    {
        var shape = field.Shape;
        var mayCreate = !shape.ReadOnly && !shape.SetLater && rights?.Create != false && MaySee(adapter, field.CreateRight);
        var mayChange = !shape.ReadOnly && !shape.SetOnce && rights?.Change != false && MaySee(adapter, field.ChangeRight);
        return shape with
        {
            Label = TextOf(adapter, shape.Label) ?? shape.Name,
            Hint = TextOf(adapter, shape.Hint),
            Section = TextOf(adapter, shape.Section),
            PatternHint = TextOf(adapter, shape.PatternHint),
            Placeholder = TextOf(adapter, shape.Placeholder),
            Choices = field.Choices?.Invoke() ?? shape.Choices,
            ReadOnly = !mayChange,
            SetOnce = mayCreate && !mayChange,
            SetLater = mayChange && !mayCreate,
        };
    }

    private static string? TextOf(IMetadataAdapter adapter, string? text) => string.IsNullOrEmpty(text) ? null : adapter.TextOf(text);
}
