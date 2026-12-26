using Serenity.Data;

namespace Lozema.Bridge.Trees;

/// <summary>A record that can stand below another one of its own kind.</summary>
public interface ITreeRow : IRow, IIdRow
{
    /// <summary>The key of the record above it. Empty on the first level.</summary>
    Field ParentIdField { get; }

    /// <summary>A whole number that puts the records of one branch in order, for trees whose order people choose. Best a BIGINT, because there are gaps between the numbers.</summary>
    Field? PlaceField => null;
}

/// <summary>Why a record may not stand there.</summary>
public enum TreeProblem
{
    NoSuchParent,
    /// <summary>It would stand below itself, or below a record that stands below it.</summary>
    BelowItself,
    TooManyLevels,
}
