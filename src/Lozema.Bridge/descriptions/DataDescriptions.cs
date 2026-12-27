using System.Globalization;
using System.Reflection;
using Lozema.AspNetCore.Descriptions;
using Serenity;
using Serenity.Abstractions;
using Serenity.ComponentModel;
using Serenity.PropertyGrid;
using Serenity.Reflection;

namespace Lozema.Bridge.Descriptions;

/// <summary>
/// Gives the forms and lists that C# already defines, those with <see cref="FormScriptAttribute"/> and <see cref="ColumnsScriptAttribute"/>, to pages that are not made of
/// the admin framework. Nothing is described a second time: a changed class changes both. Rights are applied here, on the server.
/// </summary>
/// <param name="types">Where the classes are found.</param>
/// <param name="items">Reads a class as the framework does, with what comes from its row.</param>
/// <param name="permissions">The rights of the person who asks.</param>
/// <param name="texts">The language of the person who asks.</param>
public sealed class DataDescriptions(ITypeSource types, IPropertyItemProvider items, IPermissionService permissions, ITextLocalizer texts)
{
    /// <summary>The version of what is written. It grows when a page that reads the older one would draw something wrong.</summary>
    public const int Version = 1;

    /// <summary>A form as this person may see it. Null when there is none, and also when the person may not open it: an answer tells no difference.</summary>
    public DescribedData? Form(string key) => Read<FormScriptAttribute>(key, one => (one.Key, one.Permission), FieldOf);

    /// <summary>The columns of a list as this person may see them. Null as for a form.</summary>
    public DescribedData? List(string key) => Read<ColumnsScriptAttribute>(key, one => (one.Key, one.Permission), ColumnOf);

    private DescribedData? Read<TScript>(string key, Func<TScript, (string? Key, string? Permission)> read, Func<PropertyItem, DescribedField> write)
        where TScript : Attribute
    {
        ArgumentNullException.ThrowIfNull(key);
        foreach (var type in types.GetTypesWithAttribute(typeof(TScript)))
        {
            var script = read(type.GetCustomAttribute<TScript>()!);
            if (!string.Equals(script.Key, key, StringComparison.Ordinal))
                continue;
            /* A class without a right of its own is open to nobody here. The framework would take that of the row, and show the class to everybody without one. */
            var right = script.Permission ?? type.GetCustomAttribute<BasedOnRowAttribute>()?.RowType.GetCustomAttribute<ReadPermissionAttribute>()?.Permission;
            if (right is null || !permissions.HasPermission(right))
                return null;
            return new(Version, key, [.. items.GetPropertyItemsFor(type, null).Where(MayRead).Select(write)]);
        }
        return null;
    }

    private bool MayRead(PropertyItem item) => (string.IsNullOrEmpty(item.ReadPermission) || permissions.HasPermission(item.ReadPermission)) && item.Visible != false;

    private bool MayChange(PropertyItem item) => item.ReadOnly != true && item.Updatable != false && (string.IsNullOrEmpty(item.UpdatePermission) || permissions.HasPermission(item.UpdatePermission));

    private DescribedField FieldOf(PropertyItem item) => new(item.Name, Text(item.Title) ?? item.Name, KindOf(item.EditorType))
    {
        Hint = Text(item.Hint),
        Section = Text(item.Tab) ?? Text(item.Category),
        Required = item.Required == true,
        ReadOnly = !MayChange(item),
        Longest = item.MaxLength > 0 ? item.MaxLength : null,
        Least = NumberOf(item, "minValue"),
        Most = NumberOf(item, "maxValue"),
        Decimals = item.EditorType == "Integer" ? 0 : (int?)NumberOf(item, "decimals"),
        Editor = item.EditorType,
        EditorOptions = item.EditorParams is { Count: > 0 } given ? new SortedDictionary<string, object?>(given!, StringComparer.Ordinal) : null,
    };

    private DescribedField ColumnOf(PropertyItem item) => new(item.Name, Text(item.Title) ?? item.Name, KindOf(item.FormatterType))
    {
        Hint = Text(item.Hint),
        ReadOnly = true,
        Sortable = item.Sortable != false,
        Width = item.Width > 0 ? (int)item.Width : null,
        Format = item.DisplayFormat,
    };

    /// <summary>The framework gives the key of a text, and plain words where there is none. A key without a text is not shown to people.</summary>
    private string? Text(string? given) =>
        string.IsNullOrEmpty(given) ? null : texts.TryGet(given) ?? (Keys.Any(start => given.StartsWith(start, StringComparison.Ordinal)) ? null : given);

    private static decimal? NumberOf(PropertyItem item, string option) =>
        item.EditorParams is { } given && given.TryGetValue(option, out var value) && value is not null
        && decimal.TryParse(Convert.ToString(value, CultureInfo.InvariantCulture), NumberStyles.Number, CultureInfo.InvariantCulture, out var number) ? number : null;

    private static readonly string[] Keys = ["Forms.", "Columns.", "Db."];

    private static FieldKind KindOf(string? name) => name switch
    {
        null or "" or "String" or "Textbox" or "EmailAddress" or "URL" or "Url" => FieldKind.Text,
        "TextArea" => FieldKind.LongText,
        "Integer" or "Decimal" or "Number" => FieldKind.Number,
        "Boolean" or "Checkbox" => FieldKind.YesNo,
        "Date" => FieldKind.Date,
        "DateTime" => FieldKind.Moment,
        "Lookup" or "ServiceLookup" or "Enum" or "Select" or "Radio" => FieldKind.Choice,
        _ => FieldKind.Other,
    };
}
