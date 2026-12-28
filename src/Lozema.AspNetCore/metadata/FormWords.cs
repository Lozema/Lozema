using System.Globalization;

namespace Lozema.AspNetCore.Metadata;

/// <summary>Says a problem in words, for a service that refuses a value. In Arabic or English, as the person who asks now reads.</summary>
public static class FormWords
{
    /// <summary>The sentence.</summary>
    /// <param name="problem">What <see cref="FormChecks"/> or <see cref="MetadataEngine"/> found.</param>
    /// <param name="field">The field, when it is known. Its own hint for a pattern is used.</param>
    public static string Of(FormProblem problem, DescribedField? field = null)
    {
        ArgumentNullException.ThrowIfNull(problem);
        var limit = problem.Limit?.ToString("#,##0.############", CultureInfo.InvariantCulture) ?? "";
        var english = CultureInfo.CurrentUICulture.TwoLetterISOLanguageName == "en";
        return problem.Kind switch
        {
            FormProblemKind.Missing => english ? "This field is required." : "هذا الحقل مطلوب.",
            FormProblemKind.NotAllowed => english ? "You may not change this field." : "لا يمكنك تغيير هذا الحقل.",
            FormProblemKind.TooShort => english ? $"Fewest characters: {limit}." : $"أقل عدد للأحرف: {limit}.",
            FormProblemKind.TooLong => english ? $"Most characters: {limit}." : $"أقصى عدد للأحرف: {limit}.",
            FormProblemKind.NotNumber => english ? "Enter a number." : "اكتب رقمًا.",
            FormProblemKind.TooSmall => english ? $"The smallest value is {limit}." : $"أقل قيمة هي {limit}.",
            FormProblemKind.TooLarge => english ? $"The largest value is {limit}." : $"أكبر قيمة هي {limit}.",
            FormProblemKind.TooManyDecimals => english ? $"Most digits after the point: {limit}." : $"أقصى عدد للخانات العشرية: {limit}.",
            FormProblemKind.NotDate => english ? "Enter a valid date." : "اكتب تاريخًا صحيحًا.",
            FormProblemKind.NotEmail => english ? "Enter an email address, such as name@example.com." : "اكتب بريدًا إلكترونيًا، مثل name@example.com.",
            FormProblemKind.NotUrl => english ? "Enter a web address that starts with https://" : "اكتب عنوان موقع يبدأ بـ https://",
            FormProblemKind.NotChoice => english ? "Choose a value from the list." : "اختر قيمة من القائمة.",
            _ => field?.PatternHint ?? (english ? "The value does not have the expected form." : "القيمة ليست بالشكل المطلوب."),
        };
    }
}
