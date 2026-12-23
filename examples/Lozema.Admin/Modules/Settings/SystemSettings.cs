using System.Security.Claims;
using Lozema.Admin.Audit;
using Lozema.Admin.Sales;

namespace Lozema.Admin.Settings;

[NestedPermissionKeys, DisplayText("الإعدادات")]
public static class SettingsPermissions
{
    [DescriptionText("إعدادات النظام لكل المستخدمين")]
    public const string System = "Settings:System";
    [DescriptionText("مشاركة طرق عرض القوائم مع الجميع")]
    public const string ShareViews = "Settings:ShareViews";
}

/// <summary>The one row with what holds for everyone.</summary>
[ConnectionKey("Default"), Module("Settings"), TableName("SystemSettings")]
[DisplayText("إعدادات النظام"), InstanceName("إعدادات النظام")]
[DataAuditLog, ReadPermission(SettingsPermissions.System), ModifyPermission(SettingsPermissions.System)]
public sealed class SystemSettingsRow : Row<SystemSettingsRow.RowFields>, IIdRow
{
    public const int OnlyId = 1;
    /// <summary>What the migration writes, and what the page names as the default.</summary>
    public const int DefaultMinutes = 30;

    [DisplayText("الرقم"), PrimaryKey, IdProperty, NotNull]
    public int? SystemSettingsId { get => fields.SystemSettingsId[this]; set => fields.SystemSettingsId[this] = value; }

    [DisplayText("مدة الجلسة دون نشاط، بالدقائق"), NotNull]
    public int? SessionMinutes { get => fields.SessionMinutes[this]; set => fields.SessionMinutes[this] = value; }

    [DisplayText("إلزام الجميع بالتحقق بخطوتين"), NotNull]
    public bool? NeedsSecondStep { get => fields.NeedsSecondStep[this]; set => fields.NeedsSecondStep[this] = value; }

    /// <summary>One of <see cref="Lozema.Admin.Sales.ShippingRefund"/>.</summary>
    [DisplayText("رد مبلغ الشحن"), Size(12), NotNull]
    public string? ShippingRefund { get => fields.ShippingRefund[this]; set => fields.ShippingRefund[this] = value; }

    [DisplayText("رد ثمن المرتجع التالف"), NotNull]
    public bool? RefundsDamaged { get => fields.RefundsDamaged[this]; set => fields.RefundsDamaged[this] = value; }

    [DisplayText("موافقة شخص آخر على الاسترداد"), NotNull]
    public bool? RefundNeedsSecond { get => fields.RefundNeedsSecond[this]; set => fields.RefundNeedsSecond[this] = value; }

    public sealed class RowFields : RowFieldsBase
    {
        public Int32Field SystemSettingsId = null!;
        public Int32Field SessionMinutes = null!;
        public BooleanField NeedsSecondStep = null!;
        public StringEnumField<ShippingRefund> ShippingRefund = null!;
        public BooleanField RefundsDamaged = null!;
        public BooleanField RefundNeedsSecond = null!;
    }
}

/// <summary>Reads and writes the settings of the system. They are read from the database each time, so a change holds at the next request, on every server.</summary>
public sealed class SystemSettings(ISqlConnections connections, AuditLog log)
{
    /// <summary>The same list is a rule of the table.</summary>
    public static IReadOnlyList<int> SessionLengths { get; } = [15, 30, 60, 120];

    /// <summary>For a query on "Sessions": only those that were used within the time.</summary>
    public const string StillUsed = """("LastSeenDate" > now() - make_interval(mins => (SELECT "SessionMinutes" FROM "SystemSettings")))""";

    public SystemSettingsRow Read()
    {
        using var connection = connections.NewFor<SystemSettingsRow>();
        return connection.ById<SystemSettingsRow>(SystemSettingsRow.OnlyId);
    }

    /// <summary>Whether this person must set up the second step before anything else.</summary>
    public bool MustSetUpSecondStep(ClaimsPrincipal person)
    {
        if (!int.TryParse(person.GetIdentifier(), out var userId))
            return false;
        using var connection = connections.NewFor<SystemSettingsRow>();
        return connection.Query<int>("""
            SELECT 1 FROM "SystemSettings" WHERE "NeedsSecondStep"
            AND NOT EXISTS (SELECT 1 FROM "SecondFactors" WHERE "UserId" = @userId AND "ConfirmedDate" IS NOT NULL)
            """, new { userId }).Any();
    }

    /// <summary>Changes the values that <paramref name="chosen"/> holds.</summary>
    public void Save(SystemSettingsRow chosen)
    {
        ArgumentNullException.ThrowIfNull(chosen);
        using var connection = connections.NewFor<SystemSettingsRow>();
        using var work = new UnitOfWork(connection);
        var before = AuditLog.Read(connection, new SystemSettingsRow(), SystemSettingsRow.OnlyId);
        chosen.SystemSettingsId = SystemSettingsRow.OnlyId;
        connection.UpdateById(chosen);
        var after = AuditLog.Read(connection, new SystemSettingsRow(), SystemSettingsRow.OnlyId)!;
        log.Write(connection, AuditActions.Update, after, AuditLog.Compare(before, after));
        work.Commit();
    }
}
