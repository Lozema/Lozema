using System.Globalization;
using Serenity.Data;
using Serenity.Services;

namespace Lozema.Bridge.Trees;

/// <summary>
/// Saves a record of a tree. A move is an update of its <see cref="ITreeRow.ParentIdField"/>, so the same rights, checks and logs hold for it as for any other change.
/// A circle is refused. A row with <see cref="IConcurrencyVersionRow"/> cannot be moved without its version, so the second of two people is told.
/// </summary>
public abstract class TreeSaveHandler<TRow>(IRequestContext context) : SaveRequestHandlerAsync<TRow>(context)
    where TRow : class, ITreeRow, new()
{
    /// <summary>Zero for as many as people like.</summary>
    protected virtual int MostLevels => 0;

    /// <summary>What the person reads. Give the words of the module here, such as "category" for "record".</summary>
    protected virtual string TextOf(TreeProblem problem) => (problem, CultureInfo.CurrentUICulture.TwoLetterISOLanguageName == "en") switch
    {
        (TreeProblem.NoSuchParent, true) => "The record above it is no longer there.",
        (TreeProblem.NoSuchParent, false) => "السجل الأعلى لم يعد موجودًا.",
        (TreeProblem.BelowItself, true) => "A record cannot stand below itself or below one that it holds.",
        (TreeProblem.BelowItself, false) => "لا يكون السجل ضمن نفسه ولا ضمن سجل تحته.",
        (_, true) => string.Create(CultureInfo.CurrentCulture, $"There are at most {MostLevels} levels."),
        _ => string.Create(CultureInfo.CurrentCulture, $"المستويات {MostLevels} على الأكثر."),
    };

    protected override async Task ValidateRequestAsync(CancellationToken cancellationToken = default)
    {
        await base.ValidateRequestAsync(cancellationToken);
        var field = Row.ParentIdField;
        var parent = KeyOf(field, IsUpdate && !Row.IsAssigned(field) ? Old! : Row);
        var isElsewhere = IsCreate || parent != KeyOf(field, Old!);
        var place = (Request as TreeSaveRequest<TRow>)?.Place;
        if (!isElsewhere && place is null)
            return;
        if (IsUpdate && Row is IConcurrencyVersionRow { ConcurrencyVersionField: var version } && version.IsNull(Row) && !Request.IgnoreConcurrencyVersion)
            throw DataValidation.RequiredError(version, Localizer);

        var id = IsUpdate ? KeyOf(Row.GetIdField(), Old!) : null;
        if (isElsewhere && parent is { } top && TreeRows.ProblemAt(Connection, Row, id, top, MostLevels) is { } problem)
            throw new ValidationError(problem.ToString(), field.PropertyName ?? field.Name, TextOf(problem));
        if (Row.PlaceField is { } number)
            number.AsObject(Row, number.ConvertValue(TreeRows.PlaceIn(Connection, Row, id, parent, place), CultureInfo.InvariantCulture));
    }

    private static long? KeyOf(Field field, TRow row) => field.AsObject(row) is { } key ? Convert.ToInt64(key, CultureInfo.InvariantCulture) : null;
}
