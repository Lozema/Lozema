using Serenity.Extensions.Entities;

namespace Lozema.Admin.Tasks;

/// <summary>Work of one person on one task on one day. <see cref="TimeDesk"/> writes it.</summary>
[ConnectionKey("Default"), Module("Tasks"), TableName("TimeEntries")]
[DisplayText("ساعات العمل"), InstanceName("تسجيل وقت")]
[DataAuditLog, ReadPermission(TaskPermissions.View), ModifyPermission(TaskPermissions.EditOwn)]
public sealed class TimeEntryRow : LoggingRow<TimeEntryRow.RowFields>, IIdRow, IConcurrencyVersionRow
{
    private const string Person = "jPerson", Reviewer = "jReviewer";

    [DisplayText("رقم التسجيل"), Identity, IdProperty]
    public int? TimeEntryId { get => fields.TimeEntryId[this]; set => fields.TimeEntryId[this] = value; }

    [DisplayText("الشخص"), NotNull, ForeignKey("Users", "UserId"), LeftJoin(Person), TextualField(nameof(UserName))]
    public int? UserId { get => fields.UserId[this]; set => fields.UserId[this] = value; }

    [DisplayText("اسم الشخص"), MinSelectLevel(SelectLevel.List), Expression($"{Person}.[DisplayName]")]
    public string? UserName { get => fields.UserName[this]; set => fields.UserName[this] = value; }

    /// <summary>Only the number, because not everybody who reads about hours may know the task.</summary>
    [DisplayText("رقم المهمة")]
    public int? TaskId { get => fields.TaskId[this]; set => fields.TaskId[this] = value; }

    [DisplayText("اليوم"), NotNull]
    public DateOnly? Day { get => fields.Day[this]; set => fields.Day[this] = value; }

    [DisplayText("المدة بالدقائق"), NotNull]
    public int? Minutes { get => fields.Minutes[this]; set => fields.Minutes[this] = value; }

    [DisplayText("الوصف"), Size(500)]
    public string? Note { get => fields.Note[this]; set => fields.Note[this] = value; }

    [DisplayText("قابلة للفوترة"), NotNull]
    public bool? IsBillable { get => fields.IsBillable[this]; set => fields.IsBillable[this] = value; }

    [DisplayText("بدأ المؤقت في"), DateTimeKind(DateTimeKind.Utc)]
    public DateTime? StartedAt { get => fields.StartedAt[this]; set => fields.StartedAt[this] = value; }

    [DisplayText("حالة الاعتماد"), Size(10), NotNull]
    public string? State { get => fields.State[this]; set => fields.State[this] = value; }

    [DisplayText("راجعها"), ForeignKey("Users", "UserId"), LeftJoin(Reviewer), TextualField(nameof(ReviewerName))]
    public int? ReviewerId { get => fields.ReviewerId[this]; set => fields.ReviewerId[this] = value; }

    [DisplayText("اسم المراجع"), MinSelectLevel(SelectLevel.List), Expression($"{Reviewer}.[DisplayName]")]
    public string? ReviewerName { get => fields.ReviewerName[this]; set => fields.ReviewerName[this] = value; }

    [DisplayText("روجعت في"), DateTimeKind(DateTimeKind.Utc)]
    public DateTime? ReviewedAt { get => fields.ReviewedAt[this]; set => fields.ReviewedAt[this] = value; }

    [DisplayText("ملاحظة المراجع"), Size(500)]
    public string? ReviewNote { get => fields.ReviewNote[this]; set => fields.ReviewNote[this] = value; }

    [DisplayText("الإصدار"), NotNull, Insertable(false), Updatable(false), Audited(false), MinSelectLevel(SelectLevel.List)]
    public int? Version { get => fields.Version[this]; set => fields.Version[this] = value; }

    Field IConcurrencyVersionRow.ConcurrencyVersionField => fields.Version;

    public sealed class RowFields : LoggingRowFields
    {
        public Int32Field TimeEntryId = null!;
        public Int32Field UserId = null!;
        public StringField UserName = null!;
        public Int32Field TaskId = null!;
        public DateOnlyField Day = null!;
        public Int32Field Minutes = null!;
        public StringField Note = null!;
        public BooleanField IsBillable = null!;
        public DateTimeField StartedAt = null!;
        public StringField State = null!;
        public Int32Field ReviewerId = null!;
        public StringField ReviewerName = null!;
        public DateTimeField ReviewedAt = null!;
        public StringField ReviewNote = null!;
        public Int32Field Version = null!;
    }
}
