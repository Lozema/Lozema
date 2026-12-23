using System.Data;
using System.Security.Cryptography;
using System.Text.Json;
using Microsoft.AspNetCore.DataProtection;

namespace Lozema.Admin.Settings;

/// <summary>What a letter says. The first paragraphs, then the link as a button, then the rest in small letters.</summary>
public sealed record MailContent(string Language, IReadOnlyList<string> Paragraphs, string? Link = null, string? LinkText = null, IReadOnlyList<string>? After = null);

/// <param name="Kind">Together with <paramref name="RecordId"/> it says what the letter is about, so that it can be cancelled.</param>
/// <param name="NotAfter">After this moment the letter is of no use and is not sent.</param>
public sealed record MailLetter(string Kind, int? RecordId, string ToAddress, string? ToName, string Subject, MailContent Content, DateTime? NotAfter = null);

/// <summary>One line of the list on the page of the mail server.</summary>
public sealed class MailLine
{
    public long MailMessageId { get; set; }
    public string ToAddress { get; set; } = "";
    public string Subject { get; set; } = "";
    public DateTime CreatedDate { get; set; }
    public string State { get; set; } = "";
    public string? LastError { get; set; }
}

/// <summary>
/// Letters are written into the database in the transaction of what they are about, and <see cref="MailDelivery"/> sends them. So nothing
/// waits for a mail server, no letter leaves for a change that was undone, and what a server refuses is tried again.
/// </summary>
public sealed class MailOutbox(ISqlConnections connections, IDataProtectionProvider protection)
{
    public const string Waiting = "waiting", Sent = "sent", Failed = "failed", Cancelled = "cancelled", Expired = "expired";

    /// <summary>The state of a letter, for a query on "MailMessages".</summary>
    public const string StateOf = """
        CASE WHEN "SentDate" IS NOT NULL THEN 'sent' WHEN "CancelledDate" IS NOT NULL THEN 'cancelled' WHEN "FailedDate" IS NOT NULL THEN 'failed'
        WHEN "NotAfterDate" <= now() THEN 'expired' ELSE 'waiting' END
        """;

    private readonly IDataProtector protector = protection.CreateProtector("Lozema.Admin.MailMessage.v1");

    public void Add(IDbConnection connection, MailLetter letter)
    {
        ArgumentNullException.ThrowIfNull(letter);
        connection.Execute("""
            INSERT INTO "MailMessages" ("Kind", "RecordId", "ToAddress", "ToName", "Subject", "ProtectedContent", "NotAfterDate")
            VALUES (@Kind, @RecordId, @ToAddress, @ToName, @Subject, @content, @NotAfter)
            """, new { letter.Kind, letter.RecordId, letter.ToAddress, letter.ToName, letter.Subject, content = protector.Protect(JsonSerializer.Serialize(letter.Content)), letter.NotAfter });
    }

    /// <summary>What has not left yet stays here. A letter that is being sent at this moment may still arrive.</summary>
    public static void Cancel(IDbConnection connection, string kind, int recordId) => connection.Execute("""
        UPDATE "MailMessages" SET "CancelledDate" = now(), "ProtectedContent" = NULL
        WHERE "Kind" = @kind AND "RecordId" = @recordId AND "SentDate" IS NULL AND "CancelledDate" IS NULL
        """, new { kind, recordId });

    /// <summary>Null when the keys of the server were lost.</summary>
    public MailContent? Open(string content)
    {
        try
        {
            return JsonSerializer.Deserialize<MailContent>(protector.Unprotect(content));
        }
        catch (CryptographicException)
        {
            return null;
        }
    }

    public IReadOnlyList<MailLine> Latest(int count)
    {
        using var connection = connections.NewFor<MailSettingsRow>();
        return [.. connection.Query<MailLine>($"""
            SELECT "MailMessageId", "ToAddress", "Subject", "CreatedDate", "LastError", {StateOf} AS "State"
            FROM "MailMessages" ORDER BY "MailMessageId" DESC LIMIT @count
            """, new { count })];
    }

    /// <summary>Tries a failed letter again. False when it is not a failed one, or came to be of no use.</summary>
    public bool TryAgain(long id)
    {
        using var connection = connections.NewFor<MailSettingsRow>();
        return connection.Execute("""
            UPDATE "MailMessages" SET "FailedDate" = NULL, "Tries" = 0, "NextTryDate" = now()
            WHERE "MailMessageId" = @id AND "FailedDate" IS NOT NULL AND "CancelledDate" IS NULL AND "ProtectedContent" IS NOT NULL
            """, new { id }) == 1;
    }
}
