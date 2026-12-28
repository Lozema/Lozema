using Lozema.Admin.Settings;
using Lozema.AspNetCore.Metadata;

namespace Lozema.Admin.Administration;

[EnumKey("Administration.InvitationState")]
public abstract class InvitationState : StringEnum
{
    [DescriptionText("بانتظار القبول"), Tone(ChoiceTone.Warning)]
    public const string Pending = "pending";
    [DescriptionText("انتهت مدتها"), Tone(ChoiceTone.Danger)]
    public const string Expired = "expired";
    [DescriptionText("قُبلت"), Tone(ChoiceTone.Success)]
    public const string Accepted = "accepted";
    [DescriptionText("سُحبت")]
    public const string Withdrawn = "withdrawn";
}

/// <summary>Whether the latest letter of an invitation left: what <see cref="MailOutbox.StateOf"/> gives for it.</summary>
[EnumKey("Administration.LetterState")]
public abstract class LetterState : StringEnum
{
    [DescriptionText("في الانتظار")]
    public const string Waiting = MailOutbox.Waiting;
    [DescriptionText("أُرسلت")]
    public const string Sent = MailOutbox.Sent;
    [DescriptionText("لم تُرسل")]
    public const string Failed = MailOutbox.Failed;
    [DescriptionText("أُلغيت")]
    public const string Cancelled = MailOutbox.Cancelled;
    [DescriptionText("لم تُرسل في وقتها")]
    public const string Expired = MailOutbox.Expired;
}

/// <summary>Of the letter, and of the page that its link opens.</summary>
[EnumKey("Administration.InvitationLanguage")]
public abstract class InvitationLanguage : StringEnum
{
    [DescriptionText("العربية")]
    public const string Arabic = "ar";
    [DescriptionText("الإنجليزية")]
    public const string English = "en";
}
