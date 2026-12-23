namespace Lozema.Admin.Texts;

[ColumnsScript("Texts.Text", Permission = TextPermissions.Translate)]
public sealed class TextColumns
{
    [EditLink, DisplayText("مفتاح النص"), Width(300), SortOrder(1)]
    public string? Key { get; set; }

    [DisplayText("العربية"), Width(300)]
    public string? Arabic { get; set; }

    [DisplayText("الإنجليزية"), Width(300)]
    public string? English { get; set; }

    [DisplayText("الحالة"), Width(180), Sortable(false)]
    public string? State { get; set; }
}

[FormScript("Texts.Text", Permission = TextPermissions.Translate)]
public sealed class TextForm
{
    [DisplayText("مفتاح النص"), ReadOnly(true)]
    public string? Key { get; set; }

    [DisplayText("العربية"), TextAreaEditor(Rows = 3), MaxLength(SavedTextRow.LongestText)]
    public string? Arabic { get; set; }

    [DisplayText("الإنجليزية"), TextAreaEditor(Rows = 3), MaxLength(SavedTextRow.LongestText)]
    public string? English { get; set; }
}
