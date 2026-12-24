using System.Net;
using System.Text.Json;
using Xunit;

namespace Lozema.Admin.Tests;

/// <summary>Somebody who works with tasks, for the tests of every part of the module.</summary>
internal sealed class TaskPerson(HttpClient browser, int userId, AdminServer server) : IDisposable
{
    private static int last;

    public int UserId => userId;

    /// <summary>A new person with exactly these rights.</summary>
    public static async Task<TaskPerson> OfAsync(AdminServer server, params string[] rights)
    {
        var name = $"test-task-{Interlocked.Increment(ref last)}";
        var browser = await server.WithRightsAsync(name, rights);
        return new(browser, await server.Database.ReadAsync<int>($"""SELECT "UserId" FROM "Users" WHERE "Username" = '{name}'"""), server);
    }

    public Task<HttpResponseMessage> SendAsync(string service, object request) => AdminServer.CallAsync(browser, $"/Services/Tasks/{service}", JsonSerializer.Serialize(request));

    public async Task<JsonElement> OkAsync(string service, object request)
    {
        using var answer = await SendAsync(service, request);
        var text = await answer.Content.ReadAsStringAsync(TestContext.Current.CancellationToken);
        Assert.True(answer.StatusCode == HttpStatusCode.OK, $"{service}: {text}");
        return JsonDocument.Parse(text).RootElement;
    }

    public async Task<string?> RefusedAsync(string service, object request)
    {
        using var answer = await SendAsync(service, request);
        var text = await answer.Content.ReadAsStringAsync(TestContext.Current.CancellationToken);
        Assert.True(answer.StatusCode != HttpStatusCode.OK, $"{service}: {text}");
        return JsonDocument.Parse(text).RootElement.GetProperty("Error").GetProperty("Code").GetString();
    }

    public async Task<int> AddAsync(object entity) => (await OkAsync("Task/Create", new { RequestId = Guid.NewGuid(), Entity = entity })).GetProperty("TaskId").GetInt32();

    public Task<JsonElement> ReadAsync(int id) => OkAsync("Task/Retrieve", new { TaskId = id });

    public async Task ChangeAsync(int id, object entity) => await OkAsync("Task/Update", new { TaskId = id, Version = await server.Database.ReadAsync<int>($"""SELECT "Version" FROM "Tasks" WHERE "TaskId" = {id}"""), Entity = entity });

    public async Task<int> ProjectAsync(object entity)
    {
        var values = JsonSerializer.SerializeToNode(entity)!.AsObject();
        values["Code"] ??= $"P{Interlocked.Increment(ref last)}";
        values["Name"] ??= $"مشروع {last}";
        return (await OkAsync("Project/Create", new { RequestId = Guid.NewGuid(), Entity = values })).GetProperty("ProjectId").GetInt32();
    }

    public void Dispose() => browser.Dispose();
}
