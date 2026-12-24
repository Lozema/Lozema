using System.Net;
using System.Text.RegularExpressions;
using Lozema.Admin.Host;
using Lozema.Admin.Settings;
using Lozema.AspNetCore;
using Xunit;

namespace Lozema.Admin.Tests;

/// <summary>The header and the side menu of the application (IM-03.2).</summary>
public sealed partial class ShellTests(AdminServer server)
{
    [Fact]
    public async Task Every_page_of_the_menu_opens_and_is_marked_in_it()
    {
        using var browser = await server.SignedInAsync(AdminServer.Administrator);
        foreach (var page in MainMenu.All)
        {
            var html = await browser.GetStringAsync(new Uri(page.Address[1..], UriKind.Relative), TestContext.Current.CancellationToken);
            var current = Current().Match(html);
            Assert.Equal(page.Address[1..], current.Groups[1].Value);
            Assert.Single(MainElement().Matches(html));
            Assert.DoesNotContain("aria-current=\"\"", html, StringComparison.Ordinal);
        }
    }

    /// <summary>The quick search finds a page by its name in either language, and loads a script of its own at the first use.</summary>
    [Theory]
    [InlineData("ar", "Appearance")]
    [InlineData("en", "المظهر")]
    public async Task The_menu_holds_each_name_in_the_other_language_for_the_quick_search(string language, string other)
    {
        // Not a shared person: the language stays with the account.
        server.AddPerson($"test-shell-{language}");
        using var browser = await server.SignedInAsync($"test-shell-{language}");
        using var chosen = await AdminServer.PostAsync(browser, "/account/language", ("language", language), ("returnUrl", "/"));
        var html = WebUtility.HtmlDecode(await browser.GetStringAsync(new Uri("/account/profile", UriKind.Relative), TestContext.Current.CancellationToken));
        Assert.Contains($"<a href=\"/account/appearance\" data-lz-other=\"{other}\" data-lz-words=\"", html, StringComparison.Ordinal);
        Assert.DoesNotContain("data-lz-other=\"\"", html, StringComparison.Ordinal);
        using var script = await browser.GetAsync(new Uri("/_content/Lozema/lozema-search.js", UriKind.Relative), TestContext.Current.CancellationToken);
        Assert.Equal(HttpStatusCode.OK, script.StatusCode);
    }

    [Fact]
    public async Task Someone_who_is_not_signed_in_sees_no_menu()
    {
        using var stranger = server.Browser();
        var html = await stranger.GetStringAsync(new Uri("/account/sign-in", UriKind.Relative), TestContext.Current.CancellationToken);
        Assert.DoesNotContain("lz-side", html, StringComparison.Ordinal);
        Assert.Single(MainElement().Matches(html));
    }

    [Fact]
    public async Task The_page_loads_every_script_and_style_it_names_and_its_icons_are_drawn()
    {
        using var browser = await server.SignedInAsync(AdminServer.WithoutRights);
        var html = await browser.GetStringAsync(new Uri("/account/profile", UriKind.Relative), TestContext.Current.CancellationToken);
        var files = File().Matches(html).Select(m => WebUtility.HtmlDecode(m.Groups[1].Value)).ToList();
        Assert.Contains(files, file => file.StartsWith("/host/shell.js", StringComparison.Ordinal));
        foreach (var file in files.Append("/_content/Lozema/lozema-core.js"))
        {
            using var answer = await browser.GetAsync(new Uri(file, UriKind.Relative), TestContext.Current.CancellationToken);
            Assert.True(answer.StatusCode == HttpStatusCode.OK, $"{file}: {answer.StatusCode}");
        }
        Assert.Contains("<svg class=\"lz-icon lz-flip\"", html, StringComparison.Ordinal);
        Assert.Contains("menu", LozemaIcons.Names);
    }

    [Theory]
    [InlineData(false, false, "haly-red")]
    [InlineData(true, false, "haly-red.device")]
    [InlineData(true, true, "haly-red.contrast")]
    public void The_theme_is_told_as_the_script_of_the_frame_reads_it(bool device, bool contrast, string expected) =>
        Assert.Equal(expected, ShellLook.ThemeChoice(Appearance.DefaultWith("haly") with { Theme = "haly-red", DarkWithDevice = device, HighContrast = contrast }));

    [Theory]
    [InlineData("منى أحمد", "م أ")]
    [InlineData("شركة النور للتجارة", "ش ن")]
    [InlineData("Mona Ahmed Ali", "M A")]
    [InlineData("admin", "a")]
    [InlineData(null, "")]
    public void Initials_follow_the_rule_of_the_design(string? name, string expected) => Assert.Equal(expected, ShellLook.Initials(name));

    [GeneratedRegex("<nav class=\"lz-nav\".*?<a href=\"([^\"]+)\" aria-current=\"page\"[^>]*>", RegexOptions.Singleline)]
    private static partial Regex Current();
    [GeneratedRegex("<main[ >]")]
    private static partial Regex MainElement();
    [GeneratedRegex("<(?:script|link)[^>]*(?:src|href)=\"(/[^\"]+\\.(?:js|css)[^\"]*)\"")]
    private static partial Regex File();
}
