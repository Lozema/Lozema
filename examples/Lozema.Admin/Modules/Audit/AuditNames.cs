using System.Reflection;

namespace Lozema.Admin.Audit;

/// <summary>What the entries mean in the language of the reader. An entry stores names of the code, which are the same in every language.</summary>
public sealed class AuditNames
{
    /// <summary>The name of each action.</summary>
    public required IReadOnlyDictionary<string, string> Actions { get; init; }
    public required IReadOnlyDictionary<string, AuditTypeNames> Types { get; init; }
    /// <summary>Fields that belong to no table, the same for every type.</summary>
    public required IReadOnlyDictionary<string, string> Fields { get; init; }
    public required IReadOnlyDictionary<string, string> Rights { get; init; }
}

public sealed class AuditTypeNames
{
    public required string Name { get; init; }
    public required IReadOnlyDictionary<string, string> Fields { get; init; }
    /// <summary>For a field with a fixed list of values: the name of each.</summary>
    public required IReadOnlyDictionary<string, IReadOnlyDictionary<string, string>> Values { get; init; }
}

public sealed class AuditNamesReader(ITypeSource types, IPermissionKeyLister rights, ITextLocalizer texts)
{
    /// <summary>The names in the language of this request.</summary>
    public AuditNames Read() => new()
    {
        Actions = TextsOf(typeof(AuditActionTexts)),
        Fields = TextsOf(typeof(AuditFieldTexts)),
        Rights = rights.ListPermissionKeys(includeRoles: false).ToDictionary(key => key, key => texts.TryGet("Permission." + key) ?? key),
        Types = types.GetTypesWithInterface(typeof(IRow))
            .Where(type => !type.IsAbstract && type.GetCustomAttribute<DataAuditLogAttribute>() is { Value: true })
            .Select(type => (IRow)Activator.CreateInstance(type)!)
            .ToDictionary(row => row.GetFields().RowIdentifier, NamesOf),
    };

    private AuditTypeNames NamesOf(IRow row)
    {
        var fields = AuditLog.LoggedFields(row).Concat(AuditLog.SecretFields(row)).ToList();
        return new()
        {
            Name = texts.TryGet($"Db.{row.GetFields().LocalTextPrefix}.EntitySingular") ?? row.GetFields().RowIdentifier,
            Fields = fields.ToDictionary(field => field.PropertyName ?? field.Name, field => field.GetTitle(texts)),
            Values = fields.Where(field => field is IEnumTypeField { EnumType: not null })
                .ToDictionary(field => field.PropertyName ?? field.Name, field => (IReadOnlyDictionary<string, string>)ValuesOf(((IEnumTypeField)field).EnumType!)),
        };
    }

    private Dictionary<string, string> ValuesOf(Type list)
    {
        var key = list.GetCustomAttribute<EnumKeyAttribute>()?.Value ?? list.FullName;
        return list.GetFields(BindingFlags.Public | BindingFlags.Static).Where(value => value.IsLiteral && value.FieldType == typeof(string))
            .ToDictionary(value => (string)value.GetRawConstantValue()!, value => texts.TryGet($"Enums.{key}.{value.Name}") ?? value.Name);
    }

    private Dictionary<string, string> TextsOf(Type group) => group.GetFields(BindingFlags.Public | BindingFlags.Static)
        .Where(field => field.FieldType == typeof(LocalText)).ToDictionary(field => field.Name, field => ((LocalText)field.GetValue(null)!).ToString(texts));
}
