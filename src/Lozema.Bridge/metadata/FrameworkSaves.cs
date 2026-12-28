using System.Text.Json;
using System.Text.Json.Nodes;
using Lozema.AspNetCore.Metadata;
using Serenity.Data;
using Serenity.Services;

namespace Lozema.Bridge.Metadata;

/// <summary>
/// Holds every save of a described row to the limits of its definition, whatever page or program sends it. The framework checks the rights and what the database needs; it does
/// not know limits that stand on a form alone, such as the largest number of an editor.
/// </summary>
public sealed class FrameworkSaves(MetadataEngine engine) : BaseSaveBehavior, IImplicitBehavior
{
    /// <summary>For rows whose key has a form: a row with <see cref="DescribedAttribute"/>, or one with a form class of the same key.</summary>
    public bool ActivateFor(IRow row)
    {
        ArgumentNullException.ThrowIfNull(row);
        return engine.IsDefined(MetadataKind.Form, row.Fields.LocalTextPrefix);
    }

    /// <summary>After the checks of the row's own handler, whose refusals say more than a limit can.</summary>
    /// <inheritdoc />
    public override void OnBeforeSave(ISaveRequestHandler handler)
    {
        ArgumentNullException.ThrowIfNull(handler);
        var row = handler.Row;
        var values = new JsonObject();
        foreach (var (name, value) in row.Fields.Where(row.IsAssigned).Select(field => (field.PropertyName ?? field.Name, field.AsObject(row))).Where(one => IsChecked(one.Item2)))
            values[name] = JsonSerializer.SerializeToNode(value);
        if (engine.CheckLimits(row.Fields.LocalTextPrefix, values) is [var problem, ..])
            throw new ValidationError(problem.Kind.ToString(), problem.Name, FormWords.Of(problem, engine.Form(row.Fields.LocalTextPrefix)?.Fields.FirstOrDefault(one => one.Name == problem.Name)));
    }

    /// <summary>What has a type of its own in C# is of the right kind already, so only whether it is there counts.</summary>
    private static bool IsChecked(object? value) => value is null or string or bool or int or short or long or decimal or double or float;
}
