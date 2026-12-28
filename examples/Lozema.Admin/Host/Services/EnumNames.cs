using System.Reflection;
using System.Text.Json;
using Lozema.AspNetCore.Metadata;

namespace Lozema.Admin.Host.Services;

public static class EnumNames
{
    /// <summary>The stored values of a fixed list, each with its name in the language of the reader, in the order of the code.</summary>
    public static Dictionary<string, string> Of(Type list, ITextLocalizer texts)
    {
        ArgumentNullException.ThrowIfNull(list);
        var key = list.GetCustomAttribute<EnumKeyAttribute>()?.Value ?? list.FullName;
        return list.GetFields(BindingFlags.Public | BindingFlags.Static).Where(value => value.IsLiteral && value.FieldType == typeof(string))
            .ToDictionary(value => (string)value.GetRawConstantValue()!, value => texts.TryGet($"Enums.{key}.{value.Name}") ?? value.Name);
    }

    /// <summary>What the values mean, as their <see cref="ToneAttribute"/> says, for the badges of a page. A value without a tone is not among them.</summary>
    public static Dictionary<string, string> TonesOf(Type list)
    {
        ArgumentNullException.ThrowIfNull(list);
        return list.GetFields(BindingFlags.Public | BindingFlags.Static).Where(value => value.IsLiteral && value.FieldType == typeof(string))
            .Select(value => (Value: (string)value.GetRawConstantValue()!, value.GetCustomAttribute<ToneAttribute>()?.Tone)).Where(one => one.Tone is not null)
            .ToDictionary(one => one.Value, one => JsonNamingPolicy.CamelCase.ConvertName(one.Tone.ToString()!));
    }
}
