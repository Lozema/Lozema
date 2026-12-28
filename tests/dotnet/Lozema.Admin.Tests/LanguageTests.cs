using System.Globalization;
using System.Net;
using System.Text.Json;
using System.Text.RegularExpressions;
using Lozema.Admin.Host;
using Lozema.Admin.Host.Identity;
using Lozema.AspNetCore.Culture;
using Microsoft.Extensions.DependencyInjection;
using Serenity.Abstractions;
using Serenity.Localization;
using Xunit;

namespace Lozema.Admin.Tests;

public sealed partial class LanguageTests(AdminServer server)
{
    private const string Arabic = "<html lang=\"ar\" dir=\"rtl\"";
    private const string English = "<html lang=\"en\" dir=\"ltr\"";
    private static readonly Uri SignIn = new("/account/sign-in", UriKind.Relative);

    [Fact]
    public async Task The_first_response_is_Arabic_also_for_an_English_browser()
    {
        using var browser = server.Browser();
        browser.DefaultRequestHeaders.Add("Accept-Language", "en-US,en;q=0.9");
        var page = await browser.GetStringAsync(SignIn, TestContext.Current.CancellationToken);
        Assert.Contains(Arabic, page, StringComparison.Ordinal);
        Assert.Contains("<h1>تسجيل الدخول</h1>", WebUtility.HtmlDecode(page), StringComparison.Ordinal);
    }

    [Theory]
    [InlineData("fr")]
    [InlineData("ar-SA")]
    [InlineData("\"><script>")]
    public async Task An_unknown_language_cookie_is_ignored(string value)
    {
        using var browser = server.Browser();
        browser.DefaultRequestHeaders.Add("Cookie", $"{LozemaLanguage.CookieName}={Uri.EscapeDataString(value)}");
        Assert.Contains(Arabic, await browser.GetStringAsync(SignIn, TestContext.Current.CancellationToken), StringComparison.Ordinal);
    }

    [Fact]
    public async Task A_visitor_switches_and_stays_on_the_same_address()
    {
        using var browser = server.Browser();
        using var answer = await SwitchAsync(browser, "en", "/account/sign-in?returnUrl=%2Forders%3Fstate%3Dopen");
        Assert.Equal("/account/sign-in?returnUrl=%2Forders%3Fstate%3Dopen", answer.Headers.Location!.OriginalString);

        var page = await browser.GetStringAsync(SignIn, TestContext.Current.CancellationToken);
        Assert.Contains(English, page, StringComparison.Ordinal);
        Assert.Contains("<h1>Sign in</h1>", page, StringComparison.Ordinal);
        using var missing = await browser.GetAsync(new Uri("/nothing", UriKind.Relative), TestContext.Current.CancellationToken);
        Assert.Contains(English, await missing.Content.ReadAsStringAsync(TestContext.Current.CancellationToken), StringComparison.Ordinal);
    }

    [Fact]
    public async Task The_choice_of_a_person_follows_them_and_wins_over_the_cookie()
    {
        server.AddPerson("test-english");
        using (var first = await server.SignedInAsync("test-english"))
            (await SwitchAsync(first, "en", "/")).Dispose();

        using var second = server.Browser();
        (await SwitchAsync(second, "ar", "/")).Dispose();
        (await AdminServer.SignInAsync(second, "test-english", AdminServer.Password)).Dispose();
        Assert.Contains(English, await second.GetStringAsync(new Uri("/account/profile", UriKind.Relative), TestContext.Current.CancellationToken), StringComparison.Ordinal);
    }

    [Theory]
    [InlineData("en", English)]
    [InlineData("fr", Arabic)]
    public async Task One_answer_can_be_asked_for_in_a_language_and_the_choice_stays(string asked, string shown)
    {
        server.AddPerson($"test-once-{asked}");
        using var browser = await server.SignedInAsync($"test-once-{asked}");
        (await SwitchAsync(browser, "ar", "/")).Dispose();
        var profile = new Uri("/account/profile", UriKind.Relative);

        browser.DefaultRequestHeaders.Add(SavedLanguage.OnceHeader, asked);
        Assert.Contains(shown, await browser.GetStringAsync(profile, TestContext.Current.CancellationToken), StringComparison.Ordinal);
        browser.DefaultRequestHeaders.Remove(SavedLanguage.OnceHeader);
        Assert.Contains(Arabic, await browser.GetStringAsync(profile, TestContext.Current.CancellationToken), StringComparison.Ordinal);
    }

    [Fact]
    public async Task An_unknown_language_cannot_be_chosen()
    {
        using var browser = server.Browser();
        using var answer = await SwitchAsync(browser, "fr", "/");
        Assert.Equal(HttpStatusCode.BadRequest, answer.StatusCode);
    }

    /// <summary>AR-31: every text of the application exists in both languages.</summary>
    [Fact]
    public void Every_Arabic_text_has_an_English_one()
    {
        var registry = Assert.IsType<LocalTextRegistry>(server.Services.GetRequiredService<ILocalTextRegistry>());
        var keys = registry.GetAllTextKeys(false);
        var own = keys.Where(key => ArabicLetter().IsMatch(registry.TryGet("ar", key, false) ?? "")).ToList();
        Assert.Contains("Site.Account.SignIn", own);
        var missing = own.Where(key => ArabicLetter().IsMatch(registry.TryGet("en", key, false) ?? "")).Order().ToList();
        Assert.True(missing.Count == 0, "No English text for:\n" + string.Join('\n', missing));

        // The other way round: a text that exists only in English would show in Arabic pages.
        string[] applicationParts = ["Site.", "Db.Administration.", "Db.Audit.", "Db.Sales.", "Db.Texts.", "Enums.Sales.", "Forms.Texts.", "Forms.Sales.", "Columns.Texts.", "Permission.", "Navigation."];
        // Only "15%" and the like, without a letter, reads the same in both.
        var onlyEnglish = keys.Except(own).Where(key => applicationParts.Any(part => key.StartsWith(part, StringComparison.Ordinal)) && (registry.TryGet("ar", key, false) ?? registry.TryGet("en", key, false) ?? "?a").Any(char.IsLetter)).Order().ToList();
        Assert.True(onlyEnglish.Count == 0, "No Arabic text for:\n" + string.Join('\n', onlyEnglish));
    }

    /// <summary>Every page loads the texts for scripts, so they hold only what a script can ask for.</summary>
    [Fact]
    public async Task Scripts_get_every_text_that_they_name_and_not_those_of_the_server()
    {
        var folder = new DirectoryInfo(AppContext.BaseDirectory);
        while (!File.Exists(Path.Combine(folder!.FullName, "Lozema.slnx")))
            folder = folder.Parent;
        var modules = Path.Combine(folder.FullName, "examples", "Lozema.Admin", "Modules");
        var (named, onlyByTasks) = (new HashSet<string>(), new HashSet<string>());
        foreach (var file in Directory.EnumerateFiles(modules, "*.ts*", SearchOption.AllDirectories))
        {
            var isOfTasks = Path.GetRelativePath(modules, file).Split(Path.DirectorySeparatorChar)[0] is "Tasks" or "Approvals";
            foreach (Match match in SiteGroup().Matches(await File.ReadAllTextAsync(file, TestContext.Current.CancellationToken)))
                (isOfTasks ? onlyByTasks : named).Add(match.Groups[1].Value);
        }
        onlyByTasks.ExceptWith(named);
        Assert.Contains("Orders", named);
        Assert.Contains("TaskPage", onlyByTasks);
        Assert.Empty(named.Union(onlyByTasks).Intersect(PageTexts.OnlyOnTheServer));

        // Most pages show no task, so its texts are a package of their own.
        using var browser = await server.SignedInAsync(AdminServer.Administrator);
        var groups = await GroupsAsync("/orders", TextScript());
        Assert.Empty(named.Except(groups));
        Assert.Empty(groups.Intersect(PageTexts.OnlyOnTheServer));
        Assert.Empty(groups.Intersect(onlyByTasks));
        Assert.DoesNotMatch(TaskTextScript(), await browser.GetStringAsync(new Uri("/orders", UriKind.Relative), TestContext.Current.CancellationToken));
        Assert.Equal(onlyByTasks.Order(), (await GroupsAsync("/tasks", TaskTextScript())).Order());

        // The page of an order lists its tasks and opens none, so it brings the texts of the list alone, and says where the others are.
        var order = await server.Database.ReadAsync<int>("""
            INSERT INTO "Orders" ("CustomerName", "OrderDate", "Payment", "Total", "InsertDate", "InsertUserId") VALUES ('عميل النصوص', now(), 'card', 10, now(), 0) RETURNING "OrderId"
            """);
        Assert.Equal(PageTexts.ForTasksOfRecord.Order(), (await GroupsAsync($"/orders/{order}", RecordTextScript())).Order());
        var orderPage = await browser.GetStringAsync(new Uri($"/orders/{order}", UriKind.Relative), TestContext.Current.CancellationToken);
        Assert.Contains($"data-texts=\"{TaskTextScript().Match(orderPage).Value}\"", orderPage, StringComparison.Ordinal);
        Assert.Single(TaskTextScript().Matches(orderPage));

        // So do the list, the archive and the board. Their own scripts, and those that every page of tasks shares, name no other group.
        foreach (var place in new[] { "/tasks/all", "/tasks/archive", "/tasks/board" })
        {
            Assert.Equal(PageTexts.ForTasksOfList.Order(), (await GroupsAsync(place, ListTextScript())).Order());
            var page = await browser.GetStringAsync(new Uri(place, UriKind.Relative), TestContext.Current.CancellationToken);
            Assert.Contains($"data-texts=\"{TaskTextScript().Match(page).Value}\"", page, StringComparison.Ordinal);
        }
        var ofLists = new HashSet<string>(StringComparer.Ordinal);
        foreach (var file in Directory.EnumerateFiles(Path.Combine(modules, "Tasks", "List"), "*.ts*").Concat(Directory.EnumerateFiles(Path.Combine(modules, "Tasks", "Board"), "*.ts*"))
            .Concat(Directory.EnumerateFiles(Path.Combine(modules, "Tasks"), "*.ts*")))
            ofLists.UnionWith(SiteGroup().Matches(await File.ReadAllTextAsync(file, TestContext.Current.CancellationToken)).Select(match => match.Groups[1].Value));
        Assert.Contains("TaskBoard", ofLists);
        Assert.Empty(ofLists.Intersect(onlyByTasks).Except(PageTexts.ForTasksOfList));

        using var stranger = server.Browser();
        var address = TaskTextScript().Match(await browser.GetStringAsync(new Uri("/tasks", UriKind.Relative), TestContext.Current.CancellationToken)).Value;
        using var refused = await stranger.GetAsync(new Uri(address, UriKind.Relative), TestContext.Current.CancellationToken);
        Assert.NotEqual(HttpStatusCode.OK, refused.StatusCode);

        async Task<HashSet<string>> GroupsAsync(string place, Regex wanted)
        {
            var page = await browser.GetStringAsync(new Uri(place, UriKind.Relative), TestContext.Current.CancellationToken);
            Assert.Matches(wanted, page);
            using var texts = TextsIn(await browser.GetStringAsync(new Uri(wanted.Match(page).Value, UriKind.Relative), TestContext.Current.CancellationToken));
            Assert.Equal(place == "/orders", texts.RootElement.TryGetProperty("Db", out _));
            return [.. texts.RootElement.GetProperty("Site").EnumerateObject().Select(group => group.Name)];
        }
    }

    /// <summary>The names of tables, fields and rights tell how the system is built. All three ask one after the other, so an answer kept for somebody else would show too.</summary>
    [Fact]
    public async Task Names_of_fields_and_rights_go_only_to_those_who_may_see_them()
    {
        using var administrator = await server.SignedInAsync(AdminServer.Administrator);
        var page = await administrator.GetStringAsync(new Uri("/orders", UriKind.Relative), TestContext.Current.CancellationToken);
        var address = new Uri(TextScript().Match(page).Value, UriKind.Relative);
        using var stranger = server.Browser();
        using var worker = await server.SignedInAsync(AdminServer.WithoutRights);

        using var all = TextsIn(await administrator.GetStringAsync(address, TestContext.Current.CancellationToken));
        Assert.True(all.RootElement.GetProperty("Db").TryGetProperty("Administration", out _));
        Assert.True(all.RootElement.TryGetProperty("Permission", out _));

        using var few = TextsIn(await worker.GetStringAsync(address, TestContext.Current.CancellationToken));
        Assert.False(few.RootElement.TryGetProperty("Db", out var fields) && fields.TryGetProperty("Administration", out _));
        Assert.False(few.RootElement.TryGetProperty("Permission", out _));

        using var none = TextsIn(await stranger.GetStringAsync(address, TestContext.Current.CancellationToken));
        Assert.All(["Db", "Columns", "Enums", "Permission"], part => Assert.False(none.RootElement.TryGetProperty(part, out _), part));
    }

    private static JsonDocument TextsIn(string script) => JsonDocument.Parse(script[(script.LastIndexOf(")({", StringComparison.Ordinal) + 2)..script.LastIndexOf(')')]);

    [Theory]
    [InlineData("ar", "22/12/2026", "22 ديسمبر 2026")]
    [InlineData("en", "22/12/2026", "22, 2026")]
    public void Dates_are_Gregorian_and_numbers_use_the_digits_0_to_9(string name, string date, string longDate)
    {
        var culture = LozemaCultures.All.Single(c => c.Name == name);
        var day = new DateTime(2026, 12, 22);
        Assert.Equal(date, day.ToString("d", culture));
        Assert.Contains(longDate, day.ToString("D", culture), StringComparison.Ordinal);
        Assert.Matches("^1.234.5$", 1234.5.ToString("N1", culture));
        Assert.Equal(DayOfWeek.Sunday, culture.DateTimeFormat.FirstDayOfWeek);
        Assert.IsType<GregorianCalendar>(culture.Calendar);
    }

    private static async Task<HttpResponseMessage> SwitchAsync(HttpClient browser, string language, string returnUrl)
    {
        var page = await browser.GetStringAsync(SignIn);
        using var form = new FormUrlEncodedContent(new Dictionary<string, string>
        {
            ["language"] = language,
            ["returnUrl"] = returnUrl,
            ["__RequestVerificationToken"] = AdminServer.TokenIn(page),
        });
        return await browser.PostAsync(new Uri("/account/language", UriKind.Relative), form);
    }

    [GeneratedRegex(@"\p{IsArabic}")]
    private static partial Regex ArabicLetter();

    [GeneratedRegex(@"\bSite\.(\w+)\.")]
    private static partial Regex SiteGroup();

    [GeneratedRegex(@"/DynJS\.axd/LocalText\.Site\.[^""]+")]
    private static partial Regex TextScript();

    [GeneratedRegex(@"/DynJS\.axd/LocalText\.Tasks\.[^""]+")]
    private static partial Regex TaskTextScript();

    [GeneratedRegex(@"/DynJS\.axd/LocalText\.TasksOfRecord\.[^""]+")]
    private static partial Regex RecordTextScript();

    [GeneratedRegex(@"/DynJS\.axd/LocalText\.TasksOfList\.[^""]+")]
    private static partial Regex ListTextScript();
}
