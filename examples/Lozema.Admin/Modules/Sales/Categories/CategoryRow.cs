using Serenity.Extensions.Entities;

namespace Lozema.Admin.Sales;

[ConnectionKey("Default"), Module("Sales"), TableName("Categories")]
[DisplayText("الفئات"), InstanceName("فئة")]
[DataAuditLog, ReadPermission(ProductPermissions.View), ModifyPermission(ProductPermissions.Edit)]
public sealed class CategoryRow : LoggingRow<CategoryRow.RowFields>, IIdRow, INameRow
{
    [DisplayText("الرقم"), Identity, IdProperty]
    public int? CategoryId { get => fields.CategoryId[this]; set => fields.CategoryId[this] = value; }

    [DisplayText("الاسم بالعربية"), Size(100), NotNull, QuickSearch, NameProperty, SortOrder(1)]
    public string? ArabicName { get => fields.ArabicName[this]; set => fields.ArabicName[this] = value; }

    /// <summary>Without it the Arabic name is shown.</summary>
    [DisplayText("الاسم بالإنجليزية"), Size(100), QuickSearch]
    public string? EnglishName { get => fields.EnglishName[this]; set => fields.EnglishName[this] = value; }

    public sealed class RowFields : LoggingRowFields
    {
        public Int32Field CategoryId = null!;
        public StringField ArabicName = null!;
        public StringField EnglishName = null!;
    }
}
