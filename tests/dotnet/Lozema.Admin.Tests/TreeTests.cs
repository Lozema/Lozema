using System.Diagnostics;
using System.Net;
using System.Text.Json;
using Lozema.Admin.Sales;
using Lozema.Bridge.Trees;
using Microsoft.Extensions.DependencyInjection;
using Serenity.ComponentModel;
using Serenity.Data;
using Serenity.Data.Mapping;
using Serenity.Services;
using Xunit;

namespace Lozema.Admin.Tests;

/// <summary>CX-08: a tree that is read one branch at a time, and moved. The first tests have a table of their own, whose records people put in order.</summary>
public sealed class TreeTests(AdminServer server)
{
    private const int MostLevels = 6;
    private static readonly string[] hasBelow = ["HasBelow"];

    [Fact]
    public async Task A_branch_comes_alone_and_a_big_tree_opens_at_once()
    {
        using var tree = NewTree("Big");
        // Ten on the first level, and below each of the others up to ten: 100,000 in five levels.
        Execute(tree, """INSERT INTO "TreeTest" ("Id", "ParentId", "Name", "Place") SELECT n, NULLIF((n - 1) / 10, 0), 'record ' || n, n FROM generate_series(1, 100000) n""");
        Execute(tree, """ANALYZE "TreeTest" """);
        var watch = Stopwatch.StartNew();
        var first = await ListAsync(tree, new TreeListRequest { Branch = new() });
        Assert.True(watch.Elapsed < TimeSpan.FromSeconds(2), $"{watch.Elapsed}");
        Assert.Equal((10, 10), (first.Entities.Count, first.TotalCount));
        Assert.Equal([21, 22, 23, 24, 25, 26, 27, 28, 29, 30], (await ListAsync(tree, new TreeListRequest { Branch = new() { Of = 2 } })).Entities.Select(one => one.Id!.Value));

        // A search finds records of every level, and a second request brings those above them, each once.
        var found = await ListAsync(tree, new TreeListRequest { EqualityFilter = new() { ["Name"] = "record 54321" } });
        Assert.Equal(54321, Assert.Single(found.Entities).Id);
        Assert.Equal([5, 54, 543, 5432], (await ListAsync(tree, new TreeListRequest { Above = [54321, 54322, 5432] })).Entities.Select(one => one.Id!.Value));
        Assert.Empty((await ListAsync(tree, new TreeListRequest { Above = [] })).Entities);
        await Assert.ThrowsAsync<ValidationError>(() => ListAsync(tree, new TreeListRequest { Above = [.. Enumerable.Range(1, 1001).Select(one => (long)one)] }));
    }

    [Fact]
    public async Task A_record_goes_between_two_others()
    {
        using var tree = NewTree("Order");
        Execute(tree, """INSERT INTO "TreeTest" ("Id", "ParentId", "Name", "Place") VALUES (1, NULL, 'a', NULL), (2, NULL, 'b', NULL), (3, NULL, 'c', NULL), (4, 1, 'd', NULL)""");
        await MoveAsync(tree, 3, null, new() { After = 1, Before = 2 });
        Assert.Equal("1 3 2", Order(tree, null));
        await MoveAsync(tree, 2, null, new() { Before = 1 });
        Assert.Equal("2 1 3", Order(tree, null));
        await MoveAsync(tree, 3, 1, new() { After = 4 });
        Assert.Equal(("2 1", "4 3"), (Order(tree, null), Order(tree, 1)));
        // Its neighbour has left the branch in the meantime, so it goes to the end.
        await MoveAsync(tree, 2, 1, new() { Before = 999 });
        Assert.Equal("4 3 2", Order(tree, 1));
        // So often to the same place that there is no room between the numbers any more.
        foreach (var turn in Enumerable.Range(0, 24))
        {
            await MoveAsync(tree, turn % 2 == 0 ? 2 : 3, 1, new() { After = 4 });
            Assert.Equal(turn % 2 == 0 ? "4 2 3" : "4 3 2", Order(tree, 1));
        }
        // A new one stands at the end.
        await tree.SaveAsync(new TreeSaveRequest<TreeTestRow> { Entity = new() { Id = 5, Name = "e", ParentId = 1 } }, isNew: true);
        Assert.Equal("4 3 2 5", Order(tree, 1));
    }

    [Fact]
    public async Task No_circle_no_missing_parent_and_not_too_deep()
    {
        using var tree = NewTree("Circle");
        Execute(tree, """INSERT INTO "TreeTest" ("Id", "ParentId", "Name", "Place") SELECT n, NULLIF(n - 1, 0), 'level ' || n, n FROM generate_series(1, 5) n""");
        Execute(tree, """INSERT INTO "TreeTest" ("Id", "ParentId", "Name", "Place") VALUES (10, NULL, 'a', 10), (11, 10, 'b', 11), (12, 11, 'c', 12)""");
        foreach (var (id, parent, code) in new[] { (1, 1, nameof(TreeProblem.BelowItself)), (1, 5, nameof(TreeProblem.BelowItself)), (1, 777, nameof(TreeProblem.NoSuchParent)), (11, 5, nameof(TreeProblem.TooManyLevels)) })
        {
            var refused = await Assert.ThrowsAsync<ValidationError>(() => MoveAsync(tree, id, parent));
            Assert.Equal((code, "ParentId"), (refused.ErrorCode, refused.Arguments));
        }
        await MoveAsync(tree, 12, 5);
        await MoveAsync(tree, 12, null);
        Assert.Equal("1 10 12", Order(tree, null));
    }

    [Fact]
    public async Task Of_two_people_who_move_the_same_category_the_second_is_told()
    {
        using var first = await server.SignedInAsync(AdminServer.Administrator);
        using var second = await server.SignedInAsync(AdminServer.Administrator);
        var (north, south, moved) = (await CreateAsync("شجرة الشمال"), await CreateAsync("شجرة الجنوب"), await CreateAsync("شجرة تنتقل"));
        using var ok = await CallAsync(first, "Update", new { EntityId = moved, Entity = new { ParentId = north, Version = 1 } });
        Assert.Equal(HttpStatusCode.OK, ok.StatusCode);
        using var late = await CallAsync(second, "Update", new { EntityId = moved, Entity = new { ParentId = south, Version = 1 } });
        Assert.Equal("ConcurrencyConflict", (await JsonAsync(late)).GetProperty("Error").GetProperty("Code").GetString());
        using var reader = await server.WithRightsAsync("test-tree-reader", ProductPermissions.View);
        using var refused = await CallAsync(reader, "Update", new { EntityId = moved, Entity = new { ParentId = south, Version = 2 } });
        Assert.Equal("AccessDenied", (await JsonAsync(refused)).GetProperty("Error").GetProperty("Code").GetString());

        // One branch, and who has more below it. The page of categories still gets all of them.
        using var branch = await CallAsync(reader, "List", new { Branch = new { Of = north }, IncludeColumns = hasBelow });
        var only = Assert.Single((await JsonAsync(branch)).GetProperty("Entities").EnumerateArray());
        Assert.Equal((moved, false), (only.GetProperty("CategoryId").GetInt32(), only.GetProperty("HasBelow").GetBoolean()));
        using var top = await CallAsync(reader, "List", new { Branch = new { }, IncludeColumns = hasBelow });
        var level = (await JsonAsync(top)).GetProperty("Entities").EnumerateArray().ToDictionary(one => one.GetProperty("CategoryId").GetInt32(), one => one.GetProperty("HasBelow").GetBoolean());
        Assert.Equal((true, false, false), (level[north], level[south], level.ContainsKey(moved)));
        using var all = await CallAsync(reader, "List", new { });
        Assert.Contains((await JsonAsync(all)).GetProperty("Entities").EnumerateArray(), one => one.GetProperty("CategoryId").GetInt32() == moved);

        async Task<int> CreateAsync(string name)
        {
            using var answer = await CallAsync(first, "Create", new { Entity = new { ArabicName = name } });
            return (await JsonAsync(answer)).GetProperty("EntityId").GetInt32();
        }
    }

    private static Task<HttpResponseMessage> CallAsync(HttpClient browser, string method, object request) => AdminServer.CallAsync(browser, "/Services/Sales/Category/" + method, JsonSerializer.Serialize(request));
    private static async Task<JsonElement> JsonAsync(HttpResponseMessage answer) => JsonDocument.Parse(await answer.Content.ReadAsStringAsync()).RootElement;

    /// <summary>A schema of its own for each test, so that all of them can call their table the same.</summary>
    private Tree NewTree(string name)
    {
        var tree = new Tree(server.Services.CreateAsyncScope());
        Execute(tree, $"""
            CREATE SCHEMA "Tree{name}"; SET LOCAL search_path TO "Tree{name}", public;
            CREATE TABLE "TreeTest" ("Id" BIGINT PRIMARY KEY, "ParentId" BIGINT NULL REFERENCES "TreeTest", "Name" TEXT NOT NULL, "Place" BIGINT NULL);
            CREATE INDEX "IX_Tree{name}" ON "TreeTest" ("ParentId");
            """);
        return tree;
    }
    private static void Execute(Tree tree, string sql) => tree.Work.Connection.Execute(sql);
    private static string Order(Tree tree, long? parent) =>
        tree.Work.Connection.Query<string>("""SELECT string_agg("Id"::text, ' ' ORDER BY "Place") FROM "TreeTest" WHERE "ParentId" IS NOT DISTINCT FROM @parent""", new { parent }).Single();
    private static Task<ListResponse<TreeTestRow>> ListAsync(Tree tree, TreeListRequest request) =>
        new TreeTestListHandler(tree.Context).ListAsync(tree.Work.Connection, request, TestContext.Current.CancellationToken);
    private static Task<SaveResponse> MoveAsync(Tree tree, long id, long? parent, TreePlace? place = null) =>
        tree.SaveAsync(new TreeSaveRequest<TreeTestRow> { EntityId = id, Entity = new() { ParentId = parent }, Place = place }, isNew: false);

    private sealed class Tree(AsyncServiceScope scope) : IDisposable
    {
        public UnitOfWork Work { get; } = new(scope.ServiceProvider.GetRequiredService<ISqlConnections>().NewByKey("Default"));
        public IRequestContext Context { get; } = scope.ServiceProvider.GetRequiredService<IRequestContext>();
        public Task<SaveResponse> SaveAsync(TreeSaveRequest<TreeTestRow> request, bool isNew)
        {
            var handler = new TreeTestSaveHandler(Context, MostLevels);
            return isNew ? handler.CreateAsync(Work, request, TestContext.Current.CancellationToken) : handler.UpdateAsync(Work, request, TestContext.Current.CancellationToken);
        }
        /// <summary>Nothing is kept.</summary>
        public void Dispose()
        {
            Work.Dispose();
            Work.Connection.Dispose();
            scope.Dispose();
        }
    }
    private sealed class TreeTestListHandler(IRequestContext context) : TreeListHandler<TreeTestRow>(context);
    private sealed class TreeTestSaveHandler(IRequestContext context, int mostLevels) : TreeSaveHandler<TreeTestRow>(context)
    {
        protected override int MostLevels => mostLevels;
    }
}

[ConnectionKey("Default"), TableName("TreeTest"), ReadPermission("*"), ModifyPermission("*")]
public sealed class TreeTestRow : Row<TreeTestRow.RowFields>, ITreeRow, INameRow
{
    [IdProperty, NotNull] public long? Id { get => fields.Id[this]; set => fields.Id[this] = value; }
    public long? ParentId { get => fields.ParentId[this]; set => fields.ParentId[this] = value; }
    [NotNull, NameProperty] public string? Name { get => fields.Name[this]; set => fields.Name[this] = value; }
    [SortOrder(1)] public long? Place { get => fields.Place[this]; set => fields.Place[this] = value; }

    Field ITreeRow.ParentIdField => fields.ParentId;
    Field ITreeRow.PlaceField => fields.Place;

#pragma warning disable CA1051 // The framework fills the public fields of rows.
    public sealed class RowFields : RowFieldsBase
    {
        public Int64Field Id = null!;
        public Int64Field ParentId = null!;
        public StringField Name = null!;
        public Int64Field Place = null!;
    }
}
