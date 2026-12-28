namespace Lozema.AspNetCore.Metadata;

/// <summary>What is asked for.</summary>
public enum MetadataKind
{
    /// <summary>The fields to change one record.</summary>
    Form,

    /// <summary>The columns of many records.</summary>
    List,
}

/// <summary>
/// The only place that knows where definitions come from. The one for the admin framework is <c>FrameworkMetadata</c> in Lozema.Bridge. Another one can take its place, or
/// stand beside it while modules move, and no page changes. An adapter says what is defined; who may see it is decided by <see cref="MetadataEngine"/>.
/// </summary>
public interface IMetadataAdapter
{
    /// <summary>The keys of all that it has.</summary>
    IEnumerable<string> Keys(MetadataKind kind);

    /// <summary>The definition, the same for everybody. Null when there is none. It is asked once for each key.</summary>
    DefinedData? Find(MetadataKind kind, string key);

    /// <summary>Whether the person who asks now has a right. Rights are texts whose meaning only the adapter knows.</summary>
    bool HasRight(string right);

    /// <summary>The words for a text of the definition, in the language of the person who asks now. Null when there are none.</summary>
    string? TextOf(string text);
}

/// <summary>A form or a list as it is defined, before anybody asks for it.</summary>
/// <param name="ReadRight">Who may open it. Without one nobody may.</param>
/// <param name="Shape">Everything that is the same for all people. Texts are still those of the definition.</param>
/// <param name="Fields">All fields, in their order.</param>
public sealed record DefinedData(string? ReadRight, DescribedData Shape, IReadOnlyList<DefinedField> Fields)
{
    /// <summary>Who may do what. Null when the definition says nothing of it.</summary>
    public DefinedRights? Rights { get; init; }
}

/// <summary>The rights on records. Null is "nobody".</summary>
/// <param name="Create">Who may add one.</param>
/// <param name="Change">Who may change one.</param>
/// <param name="Remove">Who may delete one.</param>
public sealed record DefinedRights(string? Create, string? Change, string? Remove);

/// <summary>A field as it is defined.</summary>
/// <param name="Shape">What is the same for all people. <see cref="DescribedField.ReadOnly"/> and <see cref="DescribedField.SetOnce"/> say what nobody may change.</param>
public sealed record DefinedField(DescribedField Shape)
{
    /// <summary>Who may see it. Without one, everybody who may open the form or the list.</summary>
    public string? ReadRight { get; init; }

    /// <summary>Who may give it to a new record. Without one, everybody who may add one.</summary>
    public string? CreateRight { get; init; }

    /// <summary>Who may change it. Without one, everybody who may change the record.</summary>
    public string? ChangeRight { get; init; }

    /// <summary>Reads the values of an enumeration, in the language of the person who asks now.</summary>
    public Func<IReadOnlyList<DescribedChoice>>? Choices { get; init; }
}
