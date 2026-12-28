using System.Globalization;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.Json.Serialization;
using System.Text.RegularExpressions;

namespace Lozema.AspNetCore.Metadata;

/// <summary>Why a value cannot be saved.</summary>
[JsonConverter(typeof(JsonStringEnumConverter<FormProblemKind>))]
public enum FormProblemKind
{
    /// <summary>It is required and empty.</summary>
    [JsonStringEnumMemberName("missing")] Missing,

    /// <summary>This person may not change it, or it does not exist. Only the server finds this.</summary>
    [JsonStringEnumMemberName("notAllowed")] NotAllowed,

    /// <summary>It has fewer letters than <see cref="FormProblem.Limit"/>.</summary>
    [JsonStringEnumMemberName("tooShort")] TooShort,

    /// <summary>It has more letters than <see cref="FormProblem.Limit"/>.</summary>
    [JsonStringEnumMemberName("tooLong")] TooLong,

    /// <summary>It is no number.</summary>
    [JsonStringEnumMemberName("notNumber")] NotNumber,

    /// <summary>It is below <see cref="FormProblem.Limit"/>.</summary>
    [JsonStringEnumMemberName("tooSmall")] TooSmall,

    /// <summary>It is above <see cref="FormProblem.Limit"/>.</summary>
    [JsonStringEnumMemberName("tooLarge")] TooLarge,

    /// <summary>It has more digits after the point than <see cref="FormProblem.Limit"/>.</summary>
    [JsonStringEnumMemberName("tooManyDecimals")] TooManyDecimals,

    /// <summary>It is no day, or no moment.</summary>
    [JsonStringEnumMemberName("notDate")] NotDate,

    /// <summary>It is no address for email.</summary>
    [JsonStringEnumMemberName("notEmail")] NotEmail,

    /// <summary>It is no address in the web.</summary>
    [JsonStringEnumMemberName("notUrl")] NotUrl,

    /// <summary>It does not fit <see cref="DescribedField.Pattern"/>.</summary>
    [JsonStringEnumMemberName("notPattern")] NotPattern,

    /// <summary>It is none of <see cref="DescribedField.Choices"/>.</summary>
    [JsonStringEnumMemberName("notChoice")] NotChoice,
}

/// <summary>One field that cannot be saved as it is.</summary>
/// <param name="Name">The field.</param>
/// <param name="Kind">What is wrong.</param>
/// <param name="Limit">The limit that it breaks.</param>
public sealed record FormProblem(string Name, FormProblemKind Kind, decimal? Limit = null);

/// <summary>
/// Checks what a page sent against the description that it was drawn from. The page finds the same problems before it sends anything: both run
/// <c>tests/description/cases.json</c>. Rules that need the database stay with the service that saves.
/// </summary>
public static partial class FormChecks
{
    /// <summary>One problem for each field at most, in the order of the form. Fields that the person may not change are not looked at: do not save them.</summary>
    /// <param name="form">The form as this person may see it.</param>
    /// <param name="values">What the page sent, by the names of the fields.</param>
    /// <param name="isNew">Whether the record is a new one, which may take fields that never change after that.</param>
    public static IReadOnlyList<FormProblem> Find(DescribedData form, JsonObject values, bool isNew = false)
    {
        ArgumentNullException.ThrowIfNull(form);
        ArgumentNullException.ThrowIfNull(values);
        return [.. form.Fields.Where(field => field.MayChange(isNew)).Select(field => Look(field, values[field.Name])).OfType<FormProblem>()];
    }

    private static FormProblem? Look(DescribedField field, JsonNode? value)
    {
        var kind = value?.GetValueKind() ?? JsonValueKind.Null;
        var text = kind == JsonValueKind.String ? (string)value! : null;
        if (kind == JsonValueKind.Null || (text is not null && string.IsNullOrWhiteSpace(text)))
            return field.Required ? new(field.Name, FormProblemKind.Missing) : null;
        return field.Kind switch
        {
            FieldKind.Number => LookAtNumber(field, kind == JsonValueKind.Number && decimal.TryParse(value!.ToJsonString(), NumberStyles.Float, CultureInfo.InvariantCulture, out var number) ? number : null),
            FieldKind.Date => text is not null && DateOnly.TryParseExact(text, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out _) ? null : new(field.Name, FormProblemKind.NotDate),
            FieldKind.Moment => text is not null && text.Contains('T', StringComparison.Ordinal) && DateTimeOffset.TryParse(text, CultureInfo.InvariantCulture, DateTimeStyles.None, out _) ? null : new(field.Name, FormProblemKind.NotDate),
            FieldKind.Choice when field.Choices is { } choices => choices.Any(one => one.Value.ToString() == (text ?? value!.ToJsonString())) ? null : new(field.Name, FormProblemKind.NotChoice),
            _ => text is not null ? LookAtText(field, text) : null,
        };
    }

    private static FormProblem? LookAtText(DescribedField field, string text) => text switch
    {
        _ when text.Length < field.Shortest => new(field.Name, FormProblemKind.TooShort, field.Shortest),
        _ when text.Length > field.Longest => new(field.Name, FormProblemKind.TooLong, field.Longest),
        _ when field.Shape == TextShape.Email && !Email().IsMatch(text) => new(field.Name, FormProblemKind.NotEmail),
        _ when field.Shape == TextShape.Url && !Url().IsMatch(text) => new(field.Name, FormProblemKind.NotUrl),
        _ when field.Pattern is { } pattern && !Fits(pattern, text) => new(field.Name, FormProblemKind.NotPattern),
        _ => null,
    };

    /// <summary>As a browser reads it. A pattern that needs very long for a text does not fit it.</summary>
    private static bool Fits(string pattern, string text)
    {
        try
        {
            return Regex.IsMatch(text, $"^(?:{pattern})$(?!\n)", RegexOptions.ECMAScript, TimeSpan.FromMilliseconds(200));
        }
        catch (RegexMatchTimeoutException)
        {
            return false;
        }
    }

    /* The same as in checks.ts. Whether the address exists is known only when something is sent there. */
    [GeneratedRegex(@"^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$(?!\n)", RegexOptions.None, 200)]
    private static partial Regex Email();

    [GeneratedRegex(@"^https?://[^\s/?#]+([/?#]\S*)?$(?!\n)", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, 200)]
    private static partial Regex Url();

    private static FormProblem? LookAtNumber(DescribedField field, decimal? given) => given switch
    {
        null => new(field.Name, FormProblemKind.NotNumber),
        { } number when field.Decimals is { } digits && decimal.Round(number, digits) != number => new(field.Name, FormProblemKind.TooManyDecimals, digits),
        { } number when number < field.Least => new(field.Name, FormProblemKind.TooSmall, field.Least),
        { } number when number > field.Most => new(field.Name, FormProblemKind.TooLarge, field.Most),
        _ => null,
    };
}
