using System.Net;
using System.Text.Json;
using Lozema.Admin.Administration;
using Lozema.Admin.Host.Identity;
using Microsoft.Extensions.DependencyInjection;
using Serenity;
using Serenity.Abstractions;
using Xunit;

namespace Lozema.Admin.Tests;

/// <summary>SEC-06 and SEC-07, with direct requests, as somebody would send them who goes around the screens.</summary>
public sealed class AccessRulesTests(AdminServer server)
{
    private const string Security = AdministrationPermissions.Security;

    /// <summary>A right the application knows and the officer below lacks.</summary>
    private const string OtherRight = AdminServer.OtherRight;

    [Fact]
    public async Task Nobody_changes_their_own_access_not_even_an_administrator()
    {
        using var admin = await server.SignedInAsync(AdminServer.Administrator);
        var self = await IdAsync(AdminServer.Administrator);
        var role = await NewRoleAsync(admin, "own-access");
        await RefusedAsync(admin, "UserRole/Update", new { UserId = self, Roles = new[] { role } }, "OwnAccess");
        await RefusedAsync(admin, "UserPermission/Update", new { UserId = self, Rights = new Dictionary<string, bool> { [Security] = true } }, "OwnAccess");
        await RefusedAsync(admin, "User/Update", new { EntityId = self, Entity = new { IsActive = 0 } }, "OwnAccess");
        await RefusedAsync(admin, "User/Update", new { EntityId = self, Entity = new { Password = "Another-Pass-4821" } }, "OwnAccess");
        await DoneAsync(admin, "User/Update", new { EntityId = self, Entity = new { DisplayName = "المدير" } });
    }

    [Fact]
    public async Task An_officer_gives_no_more_than_they_have()
    {
        using var admin = await server.SignedInAsync(AdminServer.Administrator);
        var (officer, person) = await OfficerAsync(admin, "gives");
        using var _ = officer;
        var administrator = await RoleIdAsync(RoleKeys.Administrator);
        var strong = await NewRoleAsync(admin, "gives-strong", OtherRight);
        var empty = await NewRoleAsync(admin, "gives-empty");

        await RefusedAsync(officer, "UserRole/Update", new { UserId = person, Roles = new[] { administrator } }, "MoreThanOwn");
        await RefusedAsync(officer, "UserRole/Update", new { UserId = person, Roles = new[] { strong } }, "MoreThanOwn");
        await RefusedAsync(officer, "UserPermission/Update", new { UserId = person, Rights = new Dictionary<string, bool> { [OtherRight] = true } }, "MoreThanOwn");
        await RefusedAsync(officer, "RolePermission/Update", new { RoleId = empty, Rights = new[] { OtherRight } }, "MoreThanOwn");
        await RefusedAsync(officer, "RolePermission/Update", new { RoleId = strong, Rights = Array.Empty<string>() }, "MoreThanOwn");
        await RefusedAsync(officer, "Role/Delete", new { EntityId = strong }, "MoreThanOwn");
        Assert.Equal(0L, await server.Database.ReadAsync<long>($"""SELECT count(*) FROM "UserRoles" WHERE "UserId" = {person}"""));

        await DoneAsync(officer, "UserPermission/Update", new { UserId = person, Rights = new Dictionary<string, bool> { [Security] = true } });
        await DoneAsync(officer, "RolePermission/Update", new { RoleId = empty, Rights = new[] { Security } });
        await DoneAsync(officer, "UserRole/Update", new { UserId = person, Roles = new[] { empty } });
    }

    [Fact]
    public async Task An_officer_does_not_touch_somebody_with_more_rights()
    {
        using var admin = await server.SignedInAsync(AdminServer.Administrator);
        var (officer, person) = await OfficerAsync(admin, "touches");
        using var _ = officer;
        var chief = await IdAsync(AdminServer.Administrator);
        await RefusedAsync(officer, "User/Update", new { EntityId = chief, Entity = new { Password = "Another-Pass-4821" } }, "MoreThanOwn");
        await RefusedAsync(officer, "User/Update", new { EntityId = chief, Entity = new { IsActive = 0 } }, "MoreThanOwn");
        await RefusedAsync(officer, "User/Update", new { EntityId = chief, Entity = new { Email = "taken-over@example.com" } }, "MoreThanOwn");
        await RefusedAsync(officer, "UserRole/Update", new { UserId = chief, Roles = Array.Empty<int>() }, "MoreThanOwn");

        // The role gives a right that is refused to the person. Lifting the refusal would give it.
        var strong = await NewRoleAsync(admin, "touches-strong", OtherRight);
        await DoneAsync(admin, "UserPermission/Update", new { UserId = person, Rights = new Dictionary<string, bool> { [OtherRight] = false } });
        await DoneAsync(admin, "UserRole/Update", new { UserId = person, Roles = new[] { strong } });
        await RefusedAsync(officer, "UserPermission/Update", new { UserId = person, Rights = new Dictionary<string, bool>() }, "MoreThanOwn");
    }

    /// <summary>Two administrators remove each other at the same moment. Its own database, because it must be the last two.</summary>
    [Fact]
    public async Task One_active_administrator_always_remains()
    {
        await using var alone = new AdminServer();
        await alone.InitializeAsync();
        alone.AddPerson("test-second-admin");
        using var first = await alone.SignedInAsync(AdminServer.Administrator);
        var one = await alone.Database.ReadAsync<int>($"""SELECT "UserId" FROM "Users" WHERE "Username" = '{AdminServer.Administrator}'""");
        var two = await alone.Database.ReadAsync<int>("""SELECT "UserId" FROM "Users" WHERE "Username" = 'test-second-admin'""");
        var role = await alone.Database.ReadAsync<int>($"""SELECT "RoleId" FROM "Roles" WHERE "RoleKey" = '{RoleKeys.Administrator}'""");
        for (var round = 0; round < 5; round++)
        {
            await alone.Database.ReadAsync<int>($"""
                UPDATE "Users" SET "IsActive" = 1;
                INSERT INTO "UserRoles" ("UserId", "RoleId") VALUES ({one}, {role}), ({two}, {role}) ON CONFLICT DO NOTHING;
                """);
            foreach (var row in new[] { UserRow.Fields.GenerationKey, UserRoleRow.Fields.GenerationKey, UserPermissionRow.Fields.GenerationKey })
                alone.Services.GetRequiredService<ITwoLevelCache>().ExpireGroupItems(row);
            using var a = await alone.SignedInAsync(AdminServer.Administrator);
            using var b = await alone.SignedInAsync("test-second-admin");
            var answers = await Task.WhenAll(
                CallAsync(a, "UserRole/Update", new { UserId = two, Roles = Array.Empty<int>() }),
                CallAsync(b, "User/Update", new { EntityId = one, Entity = new { IsActive = 0 } }));
            Assert.Equal(1L, await alone.Database.ReadAsync<long>($"""
                SELECT count(*) FROM "Users" u JOIN "UserRoles" l USING ("UserId") WHERE u."IsActive" = 1 AND l."RoleId" = {role}
                """));
            Assert.Contains(answers, x => x.Status == HttpStatusCode.OK);
            Assert.Contains(answers, x => x.Status != HttpStatusCode.OK);
        }
    }

    [Fact]
    public async Task The_administrator_role_and_roles_in_use_stay()
    {
        using var admin = await server.SignedInAsync(AdminServer.Administrator);
        var administrator = await RoleIdAsync(RoleKeys.Administrator);
        await RefusedAsync(admin, "Role/Delete", new { EntityId = administrator }, "AdministratorRole");
        await RefusedAsync(admin, "RolePermission/Update", new { RoleId = administrator, Rights = Array.Empty<string>() }, "AdministratorRole");

        var person = await NewPersonAsync(admin, "test-in-use");
        var role = await NewRoleAsync(admin, "in-use");
        await DoneAsync(admin, "UserRole/Update", new { UserId = person, Roles = new[] { role } });
        await RefusedAsync(admin, "Role/Delete", new { EntityId = role }, "RoleInUse");
        await DoneAsync(admin, "UserRole/Update", new { UserId = person, Roles = Array.Empty<int>() });
        await DoneAsync(admin, "Role/Delete", new { EntityId = role });
    }

    [Fact]
    public async Task New_rights_work_at_the_next_request_and_unknown_ones_are_refused()
    {
        using var admin = await server.SignedInAsync(AdminServer.Administrator);
        var person = await NewPersonAsync(admin, "test-at-once");
        using var browser = await server.SignedInAsync("test-at-once");
        Assert.NotEqual(HttpStatusCode.OK, (await CallAsync(browser, "User/List", new { })).Status);
        var role = await NewRoleAsync(admin, "at-once", Security);
        await DoneAsync(admin, "UserRole/Update", new { UserId = person, Roles = new[] { role } });
        Assert.Equal(HttpStatusCode.OK, (await CallAsync(browser, "User/List", new { })).Status);
        await DoneAsync(admin, "RolePermission/Update", new { RoleId = role, Rights = Array.Empty<string>() });
        Assert.NotEqual(HttpStatusCode.OK, (await CallAsync(browser, "User/List", new { })).Status);
        await RefusedAsync(admin, "RolePermission/Update", new { RoleId = role, Rights = (string[])["Made:Up"] }, "UnknownRight");
        await RefusedAsync(admin, "UserRole/Update", new { UserId = person, Roles = (int[])[999_999] }, "EntityNotFound");
    }

    [Fact]
    public async Task People_are_added_changed_and_switched_off()
    {
        using var admin = await server.SignedInAsync(AdminServer.Administrator);
        var person = await NewPersonAsync(admin, "test-added", "Added@Example.com");
        using var browser = await server.SignedInAsync("test-added");

        await RefusedAsync(admin, "User/Create", new { Entity = Entity("TEST-ADDED", null) }, "UniqueViolation");
        await RefusedAsync(admin, "User/Create", new { Entity = Entity("test-same-mail", "added@example.com") }, "UniqueViolation");
        await RefusedAsync(admin, "User/Create", new { Entity = Entity("اسم", null) }, "InvalidUsername");
        await RefusedAsync(admin, "User/Create", new { Entity = new { Username = "test-weak", DisplayName = "x", Password = "short" } }, "MinPasswordLength");

        // Fields that only the server sets are not taken from a request.
        await CallAsync(admin, "User/Update", new { EntityId = person, Entity = new { DisplayName = "اسم جديد", PasswordHash = "x", Source = "x" } });
        Assert.Equal("site", await server.Database.ReadAsync<string>($"""SELECT "Source" FROM "Users" WHERE "UserId" = {person}"""));
        Assert.NotEqual("x", await server.Database.ReadAsync<string>($"""SELECT "PasswordHash" FROM "Users" WHERE "UserId" = {person}"""));

        await DoneAsync(admin, "User/Update", new { EntityId = person, Entity = new { Password = "Another-Pass-4821" } });
        Assert.Equal(HttpStatusCode.Redirect, await HomeAsync(browser));
        using var again = server.Browser();
        (await AdminServer.SignInAsync(again, "test-added", "Another-Pass-4821")).Dispose();
        Assert.Equal(HttpStatusCode.OK, await HomeAsync(again));

        await DoneAsync(admin, "User/Update", new { EntityId = person, Entity = new { IsActive = 0 } });
        Assert.Equal(HttpStatusCode.Redirect, await HomeAsync(again));
        Assert.Equal("test-added", await server.Database.ReadAsync<string>($"""SELECT "Username" FROM "Users" WHERE "UserId" = {person}"""));
    }

    /// <summary>Somebody who may manage people and has no other right, and a person without rights.</summary>
    private async Task<(HttpClient Officer, int Person)> OfficerAsync(HttpClient admin, string name)
    {
        var officer = await NewPersonAsync(admin, $"test-officer-{name}");
        await DoneAsync(admin, "UserRole/Update", new { UserId = officer, Roles = new[] { await NewRoleAsync(admin, $"officer-{name}", Security) } });
        return (await server.SignedInAsync($"test-officer-{name}"), await NewPersonAsync(admin, $"test-person-{name}"));
    }

    private static object Entity(string username, string? email) => new { Username = username, DisplayName = username, Email = email, AdminServer.Password };

    private static async Task<int> NewPersonAsync(HttpClient browser, string username, string? email = null) =>
        (await DoneAsync(browser, "User/Create", new { Entity = Entity(username, email) })).GetProperty("EntityId").GetInt32();

    private static async Task<int> NewRoleAsync(HttpClient browser, string key, params string[] rights)
    {
        var id = (await DoneAsync(browser, "Role/Create", new { Entity = new { RoleKey = key, RoleName = key } })).GetProperty("EntityId").GetInt32();
        await DoneAsync(browser, "RolePermission/Update", new { RoleId = id, Rights = rights });
        return id;
    }

    private Task<int> IdAsync(string username) => server.Database.ReadAsync<int>($"""SELECT "UserId" FROM "Users" WHERE "Username" = '{username}'""");

    private Task<int> RoleIdAsync(string key) => server.Database.ReadAsync<int>($"""SELECT "RoleId" FROM "Roles" WHERE "RoleKey" = '{key}'""");

    private static async Task<HttpStatusCode> HomeAsync(HttpClient browser)
    {
        using var answer = await browser.GetAsync(new Uri("/", UriKind.Relative));
        return answer.StatusCode;
    }

    private static async Task<JsonElement> DoneAsync(HttpClient browser, string service, object request)
    {
        var (status, body) = await CallAsync(browser, service, request);
        Assert.True(status == HttpStatusCode.OK, $"{service}: {status} {body}");
        return JsonDocument.Parse(body).RootElement;
    }

    private static async Task RefusedAsync(HttpClient browser, string service, object request, string code)
    {
        var (status, body) = await CallAsync(browser, service, request);
        Assert.True(status == HttpStatusCode.BadRequest && body.Contains($"\"{code}\"", StringComparison.Ordinal), $"{service}: expected {code}, got {status} {body}");
    }

    private static async Task<(HttpStatusCode Status, string Body)> CallAsync(HttpClient browser, string service, object request)
    {
        using var answer = await AdminServer.CallAsync(browser, "/Services/Administration/" + service, JsonSerializer.Serialize(request));
        return (answer.StatusCode, await answer.Content.ReadAsStringAsync());
    }
}
