using System.Net;
using System.Text.Json;
using Lozema.Admin.Tasks;
using Xunit;

namespace Lozema.Admin.Tests;

/// <summary>What somebody loses while they are signed in is gone at their next request, without signing in again.</summary>
public sealed class TaskSessionTests(AdminServer server) : IClassFixture<AdminServer>
{
    [Fact]
    public async Task Rights_and_teams_that_are_taken_away_end_during_the_session()
    {
        using var admin = await server.SignedInAsync(AdminServer.Administrator);
        using var owner = await TaskPerson.WithAsync(server, TaskPerson.Employee);
        using var person = await TaskPerson.WithAsync(server, [.. TaskPerson.Employee, TimePermissions.Workload]);
        var team = await server.Database.ReadAsync<int>($"""INSERT INTO "Teams" ("CompanyId", "ArabicName", "InsertDate", "InsertUserId") VALUES ((SELECT min("CompanyId") FROM "Companies"), 'فريق {Guid.NewGuid():N}', now(), 0) RETURNING "TeamId" """);
        await server.WriteAsync($"""INSERT INTO "TeamMembers" ("TeamId", "UserId", "IsLead") VALUES ({team}, {owner.UserId}, false), ({team}, {person.UserId}, true)""");
        var ofTeam = await owner.AddAsync(new { Title = "of the team", Visibility = "team", TeamId = team });
        var own = await person.AddAsync(new { Title = "own" });
        await person.ReadAsync(ofTeam);
        Assert.Contains(owner.UserId, await SeenAsync());

        // Out of the team: its tasks and the work of its people are gone, the own task stays.
        await server.WriteAsync($"""DELETE FROM "TeamMembers" WHERE "TeamId" = {team} AND "UserId" = {person.UserId}""");
        Assert.Equal("EntityNotFound", await person.RefusedAsync("Task/Retrieve", new { TaskId = ofTeam }));
        Assert.DoesNotContain(owner.UserId, await SeenAsync());
        await person.ChangeAsync(own, new { Title = "still own" });

        // Only looking: reading goes on, changing ends.
        await RightsAsync(TaskPermissions.View);
        await person.ReadAsync(own);
        Assert.Equal("AccessDenied", await person.RefusedAsync("Task/Create", new { RequestId = Guid.NewGuid(), Entity = new { Title = "x" } }));
        await person.ErrorAsync("Task/Update", new { TaskId = own, Version = 2, Entity = new { Title = "x" } });
        Assert.Equal("still own", await server.Database.ReadAsync<string>($"""SELECT "Title" FROM "Tasks" WHERE "TaskId" = {own}"""));
        Assert.Equal("AccessDenied", await person.RefusedAsync("Workload/List", new { TimeZone = "UTC" }));

        await RightsAsync();
        Assert.Equal("AccessDenied", await person.RefusedAsync("Task/Retrieve", new { TaskId = own }));

        async Task RightsAsync(params string[] rights)
        {
            using var answer = await AdminServer.CallAsync(admin, "/Services/Administration/UserPermission/Update", JsonSerializer.Serialize(new { person.UserId, Rights = rights.ToDictionary(right => right, _ => true) }));
            Assert.Equal(HttpStatusCode.OK, answer.StatusCode);
        }

        async Task<List<int>> SeenAsync() => [.. (await person.OkAsync("Workload/List", new { TimeZone = "UTC" })).GetProperty("People").EnumerateArray().Select(one => one.GetProperty("UserId").GetInt32())];
    }
}
