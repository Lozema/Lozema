using System.ComponentModel.DataAnnotations;
using System.Globalization;
using System.Reflection;
using Lozema.AspNetCore.Metadata;
using Serenity;
using Serenity.Abstractions;
using Serenity.ComponentModel;
using Serenity.Data;
using Serenity.Data.Mapping;
using Serenity.PropertyGrid;
using Serenity.Reflection;

namespace Lozema.Bridge.Metadata;

/// <summary>
/// Reads what C# already defines for the admin framework: classes with <see cref="FormScriptAttribute"/> and <see cref="ColumnsScriptAttribute"/>, and rows with
/// <see cref="DescribedAttribute"/>. Nothing is described a second time. It is the only part of the metadata that knows the framework.
/// </summary>
/// <param name="types">Where the classes are found.</param>
/// <param name="items">Reads a class as the framework does, with what comes from its row.</param>
/// <param name="permissions">The rights of the person who asks.</param>
/// <param name="texts">The language of the person who asks.</param>
public sealed class FrameworkMetadata(ITypeSource types, IPropertyItemProvider items, IPermissionService permissions, ITextLocalizer texts) : IMetadataAdapter
{
    private sealed record Source(Type Type, Type? Row, string? Right);

    /// <inheritdoc />
    public IEnumerable<string> Keys(MetadataKind kind) =>
        [.. kind == MetadataKind.Form
            ? types.GetTypesWithAttribute(typeof(FormScriptAttribute)).Select(type => type.GetCustomAttribute<FormScriptAttribute>()!.Key).OfType<string>()
            : types.GetTypesWithAttribute(typeof(ColumnsScriptAttribute)).Select(type => type.GetCustomAttribute<ColumnsScriptAttribute>()!.Key).OfType<string>(),
        .. RowsFor(kind).Select(type => FieldsOf(type).LocalTextPrefix)];

    /// <inheritdoc />
    public DefinedData? Find(MetadataKind kind, string key)
    {
        if (SourceOf(kind, key) is not { } source)
            return null;
        var fields = source.Row is null ? null : FieldsOf(source.Row);
        var id = (fields as RowFieldsBase)?.IdField;
        var name = (fields as RowFieldsBase)?.NameField;
        return new(source.Right, new(MetadataEngine.Version, key, [])
        {
            Label = fields is null ? null : $"Db.{fields.LocalTextPrefix}.EntityPlural",
            IdField = id?.PropertyName,
            NameField = name?.PropertyName,
            Extensions = ExtensionsOf([source.Type, source.Row]),
        }, [.. items.GetPropertyItemsFor(source.Type, null).Where(item => item.Visible != false)
            .Select(item => (Item: item, Field: fields?.FindFieldByPropertyName(item.Name)))
            .Where(one => source.Type != source.Row || IsShown(kind, one.Field, fields!, source.Row.GetCustomAttribute<DescribedAttribute>()!.ShowsNumber))
            .Select(one => FieldOf(kind, one.Item, one.Field, new(source.Type.GetProperty(one.Item.Name), source.Row?.GetProperty(one.Item.Name))))])
        {
            Rights = source.Row is null ? null : new(RightOf<InsertPermissionAttribute>(source.Row), RightOf<UpdatePermissionAttribute>(source.Row), RightOf<DeletePermissionAttribute>(source.Row)),
        };
    }

    /// <inheritdoc />
    public bool HasRight(string right) => permissions.HasPermission(right);

    /// <summary>The framework gives the key of a text, and plain words where there is none. A key without a text is not shown to people.</summary>
    public string? TextOf(string text)
    {
        ArgumentNullException.ThrowIfNull(text);
        return texts.TryGet(text) ?? (Starts.Any(start => text.StartsWith(start, StringComparison.Ordinal)) ? null : text);
    }

    /// <summary>A class made for the page comes before the row, which has everything.</summary>
    private Source? SourceOf(MetadataKind kind, string key)
    {
        var found = kind == MetadataKind.Form ? ClassOf<FormScriptAttribute>(key, one => (one.Key, one.Permission)) : ClassOf<ColumnsScriptAttribute>(key, one => (one.Key, one.Permission));
        if (found is not null)
            return found;
        var row = RowsFor(kind).FirstOrDefault(type => FieldsOf(type).LocalTextPrefix == key);
        return row is null ? null : new(row, row, row.GetCustomAttribute<ReadPermissionAttribute>()?.Permission);
    }

    /// <summary>A class without a right, of its own or of its row, is open to nobody. The framework shows it to everybody who is signed in.</summary>
    private Source? ClassOf<TScript>(string key, Func<TScript, (string? Key, string? Right)> read) where TScript : Attribute =>
        types.GetTypesWithAttribute(typeof(TScript)).Select(type => (Type: type, Script: read(type.GetCustomAttribute<TScript>()!), Row: type.GetCustomAttribute<BasedOnRowAttribute>()?.RowType))
            .Where(one => string.Equals(one.Script.Key, key, StringComparison.Ordinal))
            .Select(one => new Source(one.Type, one.Row, one.Script.Right ?? one.Row?.GetCustomAttribute<ReadPermissionAttribute>()?.Permission)).FirstOrDefault();

    private IEnumerable<Type> RowsFor(MetadataKind kind) =>
        types.GetTypesWithAttribute(typeof(DescribedAttribute)).Where(type => IsRow(type) && (kind == MetadataKind.List || !type.GetCustomAttribute<DescribedAttribute>()!.ListOnly));

    private static bool IsRow(Type type) => typeof(IRow).IsAssignableFrom(type) && !type.IsAbstract;

    private static RowFieldsBase FieldsOf(Type row) => ((IRow)Activator.CreateInstance(row)!).Fields;

    /// <summary>As the save and delete handlers of the framework look for them.</summary>
    private static string? RightOf<TRight>(Type row) where TRight : PermissionAttributeBase =>
        row.GetCustomAttribute<TRight>()?.Permission ?? row.GetCustomAttribute<ModifyPermissionAttribute>()?.Permission ?? row.GetCustomAttribute<ReadPermissionAttribute>()?.Permission;

    /// <summary>A row has fields that are for the server only. A form gets those that somebody may fill in, and a list those that a list of the framework brings.</summary>
    private static bool IsShown(MetadataKind kind, Field? field, RowFieldsBase fields, bool showsNumber)
    {
        if (field is not null && ReferenceEquals(field, fields.IdField))
            return kind == MetadataKind.List && showsNumber;
        if (field is null || field.MinSelectLevel is SelectLevel.Never or SelectLevel.Explicit || Log.Contains(field.PropertyName))
            return false;
        return kind == MetadataKind.Form ? (field.Flags & (FieldFlags.Insertable | FieldFlags.Updatable)) != 0 && IsStored(field)
            : IsStored(field) ? !IsVersion(field, fields) : field.MinSelectLevel is SelectLevel.Always or SelectLevel.Lookup or SelectLevel.List;
    }

    private static bool IsStored(Field field) => (field.Flags & (FieldFlags.Foreign | FieldFlags.Calculated | FieldFlags.NotMapped)) == 0;

    private static bool IsVersion(Field field, RowFieldsBase fields) => Activator.CreateInstance(fields.GetType().DeclaringType!) is IConcurrencyVersionRow row && row.ConcurrencyVersionField.PropertyName == field.PropertyName;

    /// <summary>What stands on the property itself, and then on that of its row.</summary>
    private sealed record Marks(PropertyInfo? Own, PropertyInfo? OfRow)
    {
        public TMark? Get<TMark>() where TMark : Attribute => Own?.GetCustomAttribute<TMark>() ?? OfRow?.GetCustomAttribute<TMark>();
    }

    private DefinedField FieldOf(MetadataKind kind, PropertyItem item, Field? field, Marks marks)
    {
        var isForm = kind == MetadataKind.Form;
        var control = isForm ? item.EditorType : item.FormatterType;
        var relation = RelationOf(item, field, marks);
        /* The framework keeps a list of words as a text with the list beside it. */
        var words = relation is null && (field as IEnumTypeField)?.EnumType is { IsEnum: false } list ? list : null;
        var type = relation is { Many: false } || words is not null ? FieldKind.Choice : relation is not null ? FieldKind.Other : KindOf(control);
        var isNumber = type == FieldKind.Number;
        /* A form of a service of its own may open a field that the row keeps closed to every other save. */
        var ownForm = Equals(marks.Own, marks.OfRow) ? null : marks.Own;
        var (isCreated, isChanged) = isForm && item.ReadOnly != true && (field is null || (field.Flags & (FieldFlags.Foreign | FieldFlags.Calculated)) == 0)
            ? (ownForm?.GetCustomAttribute<InsertableAttribute>()?.Value ?? (item.Insertable != false && field?.Flags.HasFlag(FieldFlags.Insertable) != false),
                ownForm?.GetCustomAttribute<UpdatableAttribute>()?.Value ?? (item.Updatable != false && field?.Flags.HasFlag(FieldFlags.Updatable) != false))
            : (false, false);
        /* The framework names the words that stand on a row itself, in the one language they are written in. The field has their key, which has every language. */
        var ofRow = Equals(marks.Own, marks.OfRow) ? field?.Caption?.Key : null;
        var shape = new DescribedField(item.Name, ofRow ?? item.Title ?? item.Name, type)
        {
            Hint = item.Hint is null || ofRow is null ? item.Hint : $"{ofRow}_Hint",
            Relation = relation,
            Identifies = isNumber && field?.Flags.HasFlag(FieldFlags.Identity) == true,
            Currency = marks.Get<CurrencyAttribute>()?.Code,
            Control = marks.Get<ControlAttribute>()?.Name ?? (type == FieldKind.Other && relation is null ? control : null),
            Extensions = ExtensionsOf([marks.Own, marks.OfRow]),
            ReadOnly = !isCreated && !isChanged,
        };
        shape = isForm
            ? shape with
            {
                Section = string.IsNullOrEmpty(item.Tab) ? item.Category : item.Tab,
                Required = item.Required == true,
                Initial = item.DefaultValue is string or bool or int or short or long or decimal or double ? item.DefaultValue : null,
                SetOnce = isCreated && !isChanged,
                SetLater = isChanged && !isCreated,
                Shortest = marks.Get<StringLengthAttribute>()?.MinimumLength is > 0 and var fewest ? fewest : marks.Get<MinLengthAttribute>()?.Length,
                Longest = words is not null ? null : item.MaxLength > 0 ? item.MaxLength : marks.Get<StringLengthAttribute>()?.MaximumLength,
                Shape = control == "EmailAddress" || marks.Get<EmailAddressAttribute>() is not null ? TextShape.Email : control is "URL" or "Url" || marks.Get<UrlAttribute>() is not null ? TextShape.Url : null,
                Pattern = marks.Get<PatternAttribute>()?.Expression ?? marks.Get<RegularExpressionAttribute>()?.Pattern,
                Placeholder = marks.Get<PlaceholderAttribute>()?.Value,
                PatternHint = marks.Get<PatternAttribute>()?.Hint ?? marks.Get<RegularExpressionAttribute>()?.ErrorMessage,
                Least = isNumber ? NumberOf(item, "minValue") ?? NumberOf(marks.Get<RangeAttribute>()?.Minimum) : null,
                Most = isNumber ? NumberOf(item, "maxValue") ?? NumberOf(marks.Get<RangeAttribute>()?.Maximum) : null,
                Decimals = isNumber ? item.EditorType == "Integer" ? 0 : (int?)NumberOf(item, "decimals") ?? (field?.Scale is > 0 and var places ? places : null) : null,
            }
            : shape with
            {
                Decimals = isNumber ? DecimalsOf(item.DisplayFormat) ?? (field?.ValueType is { } value && IsWhole(value) ? 0 : field?.Scale is > 0 and var digits ? digits : null) : null,
                Measures = isNumber ? marks.Get<MeasureAttribute>()?.Kinds : null,
                Sortable = item.Sortable != false,
                SortOrder = item.SortOrder is null or 0 ? null : item.SortOrder,
                Filterable = item.NotFilterable != true && type != FieldKind.Other,
                FilterFirst = item.QuickFilter == true,
                Width = item.Width > 0 ? (int)item.Width : null,
            };
        return new(shape)
        {
            ReadRight = item.ReadPermission ?? field?.ReadPermission,
            CreateRight = item.InsertPermission ?? field?.InsertPermission,
            ChangeRight = item.UpdatePermission ?? field?.UpdatePermission,
            Choices = words is not null ? () => WordsOf(words) : ChoicesOf(control, isForm ? item.EditorParams : item.FormatterParams),
        };
    }

    /// <summary>From the key of the database, from the list that an editor offers, or from the lines that belong to the record.</summary>
    private DescribedRelation? RelationOf(PropertyItem item, Field? field, Marks marks)
    {
        if (marks.Get<MasterDetailRelationAttribute>() is { } lines)
            return LineOf(marks.OfRow ?? marks.Own) is { } line ? new(FieldsOf(line).LocalTextPrefix, true) { By = lines.ForeignKey } : null;
        var options = item.EditorParams;
        var to = marks.Get<ForeignKeyAttribute>() is { } key ? RowOf(key) is { } row ? FieldsOf(row).LocalTextPrefix : null
            : item.EditorType == "Lookup" ? options?.GetValueOrDefault("lookupKey") as string
            : item.EditorType == "ServiceLookup" && options?.GetValueOrDefault("service") is string service && service.LastIndexOf('/') is > 0 and var end ? service[..end].Replace('/', '.')
            : null;
        return to is null ? null : new(to) { By = field?.TextualField };
    }

    private static Type? LineOf(PropertyInfo? property) => property?.PropertyType is { IsGenericType: true } list && list.GetGenericArguments() is [var line] && IsRow(line) ? line : null;

    private Type? RowOf(ForeignKeyAttribute key) =>
        key.RowType ?? types.GetTypesWithInterface(typeof(IRow)).Where(IsRow).FirstOrDefault(type => type.GetCustomAttribute<TableNameAttribute>()?.Name == key.Table);

    private static Dictionary<string, object>? ExtensionsOf(IEnumerable<MemberInfo?> places)
    {
        Dictionary<string, object> all = new(StringComparer.Ordinal);
        foreach (var one in places.OfType<MemberInfo>().Distinct().SelectMany(place => place.GetCustomAttributes<MetadataExtensionAttribute>()))
            all.TryAdd(one.Name, one.Value);
        return all.Count == 0 ? null : all;
    }

    private static bool IsWhole(Type type) => (Nullable.GetUnderlyingType(type) ?? type) is var bare && (bare == typeof(int) || bare == typeof(long) || bare == typeof(short));

    private static decimal? NumberOf(PropertyItem item, string option) => item.EditorParams is { } given && given.TryGetValue(option, out var value) ? NumberOf(value) : null;

    private static decimal? NumberOf(object? value) =>
        value is not null && decimal.TryParse(Convert.ToString(value, CultureInfo.InvariantCulture), NumberStyles.Number, CultureInfo.InvariantCulture, out var number) ? number : null;

    /// <summary>The digits after the point in a format such as <c>#,##0.00</c>. Null for one that says nothing of them.</summary>
    private static int? DecimalsOf(string? format) =>
        format is null || format.Any(char.IsLetter) || !format.Contains('0', StringComparison.Ordinal) ? null : format.IndexOf('.', StringComparison.Ordinal) is >= 0 and var at ? format[at..].Count(one => one is '0' or '#') : 0;

    /// <summary>The values of an enumeration, in the order of the code. They are part of the program, so everybody who sees the field may see them.</summary>
    private Func<IReadOnlyList<DescribedChoice>>? ChoicesOf(string? control, Dictionary<string, object?>? options)
    {
        if (control != "Enum" || options is null || !options.TryGetValue("enumKey", out var given) || given is not string key)
            return null;
        var type = types.GetTypes().FirstOrDefault(one => one.IsEnum && EnumMapper.GetEnumTypeKey(one) == key);
        return type is null ? null
            : () => [.. type.GetFields(BindingFlags.Public | BindingFlags.Static).Select(one => (Enum)one.GetValue(null)!).Select(value => new DescribedChoice(Convert.ToInt32(value, CultureInfo.InvariantCulture), value.GetText(texts) ?? value.ToString())
            {
                Tone = type.GetField(value.ToString())?.GetCustomAttribute<ToneAttribute>()?.Tone,
            })];
    }

    /// <summary>A class of constants that derives from <see cref="StringEnum"/>, in the order of the code.</summary>
    private IReadOnlyList<DescribedChoice> WordsOf(Type list) =>
        [.. list.GetFields(BindingFlags.Public | BindingFlags.Static).Where(one => one.IsLiteral && one.FieldType == typeof(string))
            .Select(one => new DescribedChoice((string)one.GetRawConstantValue()!, texts.TryGet($"Enums.{EnumMapper.GetEnumTypeKey(list)}.{one.Name}") ?? one.Name) { Tone = one.GetCustomAttribute<ToneAttribute>()?.Tone })];

    private static readonly string[] Starts = ["Forms.", "Columns.", "Db."];

    /// <summary>Who added and changed a record, and when. The audit log says it.</summary>
    private static readonly string[] Log = ["InsertUserId", "InsertDate", "UpdateUserId", "UpdateDate"];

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
