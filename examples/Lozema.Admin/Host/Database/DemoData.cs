using Lozema.Admin.Administration;
using Lozema.Admin.Host.Identity;
using Lozema.AspNetCore.Culture;

namespace Lozema.Admin.Host.Database;

/// <summary>
/// Invented people and roles, to try the screens with. It is a command and not a migration, so a real database never gets them by
/// updating. Every address ends in example.com, which belongs to nobody.
/// </summary>
public sealed class DemoData(ISqlConnections connections, IPasswordHashService hashes, IPasswordStrengthValidator strength, IConfiguration settings)
{
    public const int PeopleCount = 500;

    /// <summary>One account for each role, for signing in.</summary>
    public static IReadOnlyList<(string Role, string RoleName, string Username, string Name)> Accounts { get; } =
    [
        ("manager", "مدير", "demo-manager", "منى التجريبية"),
        ("editor", "محرر", "demo-editor", "إياد التجريبي"),
        ("viewer", "مشاهد", "demo-viewer", "Vera Example"),
    ];

    // Chosen for what makes Arabic hard: hamza, long alef, final ya and ta marbuta, vowel marks, and Latin names among Arabic ones.
    private static readonly string[] FirstNames =
        ["أحمد", "إيمان", "آدم", "هدى", "فاطمة", "مُحَمَّد", "رؤى", "عبد الله", "ليلى", "يحيى", "سارة", "هانئ", "Adam", "Sara", "Omar", "Lina"];
    private static readonly string[] LastNames =
        ["النموذجي", "التجريبية", "المثال", "العيّنة", "الافتراضي", "الخيالية", "المؤقت", "Example", "Sample", "Placeholder", "Testman"];

    /// <summary>Returns the password of the accounts in <see cref="Accounts"/>. Nobody can sign in as one of the other people.</summary>
    public string Add(string? password)
    {
        if (!settings.GetValue<bool>("Database:AllowDemoData"))
            throw new ValidationError("DemoDataNotAllowed", "Invented people are only for test databases. Set Database:AllowDemoData to true for this one.");
        if (password is null)
            password = Passwords.Random();
        else
            strength.Validate(password);

        using var connection = connections.NewFor<UserRow>();
        using var work = new UnitOfWork(connection);
        connection.Execute($"""LOCK TABLE "{UserRow.Fields.TableName}" IN SHARE ROW EXCLUSIVE MODE""");
        var everyone = connection.Count<UserRow>();
        var administrators = connection.Count<UserRoleRow>(UserRoleRow.Fields.RoleKey == RoleKeys.Administrator);
        if (everyone > administrators)
            throw new ValidationError("PeopleExist", "This database has people already, so nothing was added.");

        var now = DateTime.UtcNow;
        var roles = Accounts.Select(account => (int)connection.InsertAndGetID(new RoleRow
        {
            RoleKey = account.Role,
            RoleName = account.RoleName,
            InsertDate = now,
            InsertUserId = UserRow.SystemUserId,
        })!.Value).ToArray();

        var known = hashes.Hash(password);
        for (var i = 0; i < Accounts.Count; i++)
            AddPerson(Accounts[i].Username, Accounts[i].Name, $"{Accounts[i].Username}@example.com", known, active: true, language: null, [roles[i]]);

        // One hash is enough for all of them: nobody ever sees the password it came from.
        var closed = hashes.Hash(Passwords.Random());
        for (var i = Accounts.Count; i < PeopleCount; i++)
        {
            var username = $"person{i:000}";
            int[] theirs = (i % 10) switch
            {
                0 => [],
                1 => [roles[0]],
                2 or 3 or 4 => [roles[1]],
                5 => [roles[1], roles[2]],
                _ => [roles[2]],
            };
            AddPerson(username, $"{FirstNames[i % FirstNames.Length]} {LastNames[i % LastNames.Length]}",
                i % 7 == 0 ? null : $"{username}@example.com", closed, active: i % 9 != 0,
                (i % 4) switch { 0 => LozemaCultures.English, 1 => LozemaCultures.Arabic, _ => null }, theirs);
        }
        work.Commit();
        return password;

        void AddPerson(string username, string name, string? email, PasswordHashResult secret, bool active, string? language, int[] roleIds)
        {
            var id = (int)connection.InsertAndGetID(new UserRow
            {
                Username = username,
                NormalizedUsername = BaseUserRetrieveService.NormalizeUsername(username),
                DisplayName = name,
                Email = email,
                NormalizedEmail = email is null ? null : BaseUserRetrieveService.NormalizeEmail(email),
                Source = UserRow.OwnSource,
                PasswordHash = secret.Hash,
                PasswordSalt = secret.Salt,
                IsActive = (short)(active ? 1 : 0),
                Language = language,
                InsertDate = now,
                InsertUserId = UserRow.SystemUserId,
            })!.Value;
            foreach (var role in roleIds)
                connection.Insert(new UserRoleRow { UserId = id, RoleId = role });
        }
    }
}
