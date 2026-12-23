namespace Lozema.Admin.Administration;

[NestedLocalTexts(Prefix = "Site.Access.")]
public static class AccessTexts
{
    public static readonly LocalText OwnAccess = "لا يمكنك تغيير أدوارك أو صلاحياتك أو كلمة مرورك أو حالة حسابك من هنا.";
    public static readonly LocalText MoreThanOwn = "لا يمكنك إدارة صلاحيات ليست لديك.";
    public static readonly LocalText LastAdministrator = "يجب أن يبقى مدير نظام نشط واحد على الأقل.";
    public static readonly LocalText AdministratorRole = "لا يمكن تغيير صلاحيات دور مدير النظام أو حذفه.";
    public static readonly LocalText RoleInUse = "هذا الدور مستخدم. أزله من المستخدمين أولًا.";
    public static readonly LocalText UnknownRight = "إحدى الصلاحيات غير معروفة.";
    public static readonly LocalText NoSuchPerson = "المستخدم غير موجود.";
    public static readonly LocalText NoSuchRole = "الدور غير موجود.";
    public static readonly LocalText InvalidRoleKey = "يبدأ المفتاح بحرف لاتيني صغير، ويحتوي على حروف لاتينية صغيرة وأرقام وشرطات فقط.";
    public static readonly LocalText InvalidUsername = "يبدأ اسم المستخدم بحرف لاتيني، ويحتوي على حروف لاتينية وأرقام والرموز . - _ @ فقط.";
    public static readonly LocalText UsernameTaken = "اسم المستخدم مستخدم من قبل.";
    public static readonly LocalText EmailTaken = "البريد الإلكتروني مستخدم من قبل.";
}
