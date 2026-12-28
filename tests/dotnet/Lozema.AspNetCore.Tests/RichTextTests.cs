using System.Text.RegularExpressions;
using AngleSharp.Html.Parser;
using Lozema.AspNetCore.Files;
using Lozema.AspNetCore.Text;
using Xunit;

namespace Lozema.AspNetCore.Tests;

/// <summary>SEC-09, CX-14. What people write with the editor, and what somebody sends who does not use it.</summary>
public sealed partial class RichTextTests
{
    private const string Own = "/files/5f0e6f0a-3a52-4a0c-9f0b-0d4c8a5f9b11/content";

    [Theory]
    [InlineData("<p>a</p>", "<p>a</p>")]
    [InlineData("<h1>a</h1><p style=\"color:red\" class=\"x\" id=\"y\" dir=\"rtl\">b</p>", "a<p dir=\"rtl\">b</p>")]
    [InlineData("<a href=\"javascript:alert(1)\">x</a>", "<a rel=\"noopener noreferrer nofollow\" target=\"_blank\">x</a>")]
    [InlineData("<a href=\"JaVa&#x09;Script:alert(1)\">x</a>", "<a rel=\"noopener noreferrer nofollow\" target=\"_blank\">x</a>")]
    [InlineData("<a href=\"https://example.com/\" onmouseover=\"x()\" target=\"_top\">x</a>", "<a href=\"https://example.com/\" target=\"_blank\" rel=\"noopener noreferrer nofollow\">x</a>")]
    [InlineData("<div><script>a()</script><style>b{}</style>نص</div>", "نص")]
    [InlineData("<script>&lt;img src=x onerror=a()&gt;</script>x<noscript><p title=\"</noscript><img src=x onerror=a()>\"></p></noscript>", "x\"&gt;<p></p>")]
    [InlineData("<img src=x onerror=alert(1)><svg><script>x</script></svg><iframe src=//x></iframe>", null)]
    [InlineData("<p><br></p>", null)]
    [InlineData("<ol start=\"3\" type=\"a\"><li>x</li></ol>", "<ol start=\"3\" type=\"a\"><li>x</li></ol>")]
    [InlineData("<table><tbody><tr><td colspan=\"2\" href=\"x\">x</td></tr></tbody></table>", "<table><tbody><tr><td colspan=\"2\">x</td></tr></tbody></table>")]
    public void A_text_keeps_only_what_the_editor_writes(string html, string? clean) => Assert.Equal(clean, RichText.Clean(html));

    [Theory]
    [InlineData($"""<img src="{Own}" alt="المخزن" data-size="small" data-place="end">""", $"""<img src="{Own}" alt="المخزن" data-size="small" data-place="end">""")]
    [InlineData($"""<p>a</p><img src="{Own}" alt="">""", $"""<p>a</p><img src="{Own}" alt="">""")]
    [InlineData($"""<img alt="x" src="{Own}" width="9000" style="position:fixed" onload="a()" srcset="//evil.example/x 2x" data-size="9000px" data-place="end" data-x="1">""", $"""<img alt="x" src="{Own}" data-place="end">""")]
    [InlineData($"""<p data-align="center" data-size="small">a</p><p data-align="justify">b</p>""", """<p data-align="center">a</p><p>b</p>""")]
    [InlineData($"""<p>a</p><img src="{Own}">""", "<p>a</p>")]
    [InlineData("""<p>a</p><img src="https://evil.example/x.png" alt="x">""", "<p>a</p>")]
    [InlineData("""<p>a</p><img src="//evil.example/x.png" alt="x">""", "<p>a</p>")]
    [InlineData("""<p>a</p><img src="/\\evil.example/x.png" alt="x">""", "<p>a</p>")]
    [InlineData("""<p>a</p><img src="/&#9;/evil.example/x.png" alt="x">""", "<p>a</p>")]
    [InlineData("""<p>a</p><img src="/files/../account/leave" alt="x">""", "<p>a</p>")]
    [InlineData("""<p>a</p><img src="/files/%2e%2e/account/leave" alt="x">""", "<p>a</p>")]
    [InlineData("""<p>a</p><img src="data:image/png;base64,iVBORw0KGgo=" alt="x">""", "<p>a</p>")]
    [InlineData("""<p>a</p><img src="data:image/svg+xml,<svg onload=a()>" alt="x">""", "<p>a</p>")]
    [InlineData("""<p>a</p><img src="blob:https://example.com/1" alt="x">""", "<p>a</p>")]
    [InlineData("""<p>a</p><svg><image href="/files/x" /></svg><picture><source srcset="//evil.example/x"></picture>""", "<p>a</p>")]
    public void A_picture_comes_only_from_this_site_and_with_a_description(string html, string clean) => Assert.Equal(clean, RichText.Clean(html, _ => true));

    [Fact]
    public void Which_pictures_belong_to_a_text_is_for_the_application_to_say()
    {
        const string text = $"""<p>a</p><img src="{Own}" alt="x"><img src="/files/other" alt="y">""";
        Assert.Equal("<p>a</p>", RichText.Clean(text));
        Assert.Equal($"""<p>a</p><img src="{Own}" alt="x">""", RichText.Clean(text, address => LozemaFiles.IdOf(address, "/files") is not null));
        Assert.Equal([Own, "/files/other"], RichText.PicturesOf(text));
        // A picture alone is a text too, and without one nothing is left.
        Assert.NotNull(RichText.Clean($"""<img src="{Own}" alt="">""", _ => true));
        Assert.Null(RichText.Clean($"""<img src="{Own}" alt="x">"""));
    }

    [Theory]
    [InlineData(Own, true)]
    [InlineData("/files/5f0e6f0a-3a52-4a0c-9f0b-0d4c8a5f9b11/content?download=true", false)]
    [InlineData("/files/5f0e6f0a-3a52-4a0c-9f0b-0d4c8a5f9b11", false)]
    [InlineData("/other/5f0e6f0a-3a52-4a0c-9f0b-0d4c8a5f9b11/content", false)]
    [InlineData("/files/5f0e6f0a-3a52-4a0c-9f0b-0d4c8a5f9b1x/content", false)]
    [InlineData(null, false)]
    public void The_address_of_a_file_is_read_as_a_whole(string? address, bool isFile) => Assert.Equal(isFile, LozemaFiles.IdOf(address, "files/") is not null);

    /// <summary>Kinds of attacks from public lists: broken tags, other names for a script, parts that a browser reads twice.</summary>
    [Theory]
    [InlineData("<ScRiPt>alert(1)</sCrIpT>")]
    [InlineData("<scr<script>ipt>alert(1)</scr</script>ipt>")]
    [InlineData("<img src=x onerror=alert(1)//")]
    [InlineData("<img/src=`x`/onerror=alert(1)>")]
    [InlineData("<IMG SRC=\"jav&#x0A;ascript:alert(1);\" alt=x>")]
    [InlineData("<IMG LOWSRC=\"javascript:alert(1)\" DYNSRC=\"javascript:alert(1)\" alt=x>")]
    [InlineData("<svg/onload=alert(1)>")]
    [InlineData("<svg><a xlink:href=\"javascript:alert(1)\"><text>x</text></a></svg>")]
    [InlineData("<svg><animate attributeName=href values=javascript:alert(1) /></svg>")]
    [InlineData("<math><mtext><table><mglyph><style><!--</style><img title=\"--&gt;&lt;img src=1 onerror=alert(1)&gt;\">")]
    [InlineData("<form><math><mtext></form><form><mglyph><svg><mtext><style><path id=\"</style><img onerror=alert(1) src>\">")]
    [InlineData("<noscript><p title=\"</noscript><img src=x onerror=alert(1)>\">")]
    [InlineData("<textarea><img title=\"</textarea><img src=x onerror=alert(1)>\"></textarea>")]
    [InlineData("<a href=\" &#14; javascript:alert(1)\">x</a>")]
    [InlineData("<a href=\"vbscript:msgbox(1)\">x</a><a href=\"data:text/html,<script>alert(1)</script>\">y</a>")]
    [InlineData("<a href=\"java\0script:alert(1)\">x</a>")]
    [InlineData("<iframe srcdoc=\"<script>alert(1)</script>\"></iframe><embed src=//x><object data=//x></object>")]
    [InlineData("<body onload=alert(1)><base href=//evil.example/><meta http-equiv=refresh content=\"0;url=//evil.example\"><link rel=stylesheet href=//evil.example>")]
    [InlineData("<form action=//evil.example><button formaction=javascript:alert(1)>x</button><input autofocus onfocus=alert(1)></form>")]
    [InlineData("<p style=\"background:url(javascript:alert(1))\" onclick=alert(1)>x</p><style>@import '//evil.example'</style>")]
    [InlineData("<details open ontoggle=alert(1)>x</details><video><source onerror=alert(1)></video><marquee onstart=alert(1)>x</marquee>")]
    [InlineData("<table background=\"javascript:alert(1)\"><td background=\"javascript:alert(1)\">x")]
    [InlineData("<!--[if gte IE 4]><script>alert(1)</script><![endif]--><![CDATA[<img src=x onerror=alert(1)>]]>")]
    [InlineData("<template><img src=x onerror=alert(1)></template><xmp><img src=x onerror=alert(1)></xmp>")]
    [InlineData("<p id=location name=body class=lz-btn>x</p><a name=attributes ping=//evil.example href=https://example.com/>y</a>")]
    public void An_attack_comes_out_harmless(string attack)
    {
        var clean = RichText.Clean(attack, address => LozemaFiles.IdOf(address, "/files") is not null) ?? "";
        // Read again, as the browser of the reader does, and then once more.
        Assert.Equal(clean, RichText.Clean(clean) ?? "");
        using var page = new HtmlParser(new HtmlParserOptions { IsScripting = true }).ParseDocument($"<body>{clean}</body>");
        foreach (var element in page.Body!.QuerySelectorAll("*"))
        {
            var known = Assert.Contains(element.LocalName, RichText.Allowed);
            Assert.All(element.Attributes, one => Assert.Contains(one.Name, known));
            Assert.Matches("^(https?|mailto|tel):", element.GetAttribute("href") ?? "https:");
        }
        Assert.Empty(page.Head!.Children);
    }

    [Fact]
    public void The_words_alone_have_the_descriptions_of_the_pictures() => Assert.Equal("أول المخزن ثان", RichText.TextOf($"""<p>أول</p><img src="{Own}" alt="المخزن"><img src="{Own}" alt=""><p>ثان</p>"""));

    /// <summary>Both ways: what the editor writes is kept, and the server allows nothing that the editor does not know.</summary>
    [Fact]
    public void The_cleaner_and_the_editor_allow_the_same()
    {
        var source = File.ReadAllText(Path.Combine(Root(), "src/Lozema.React/rich-text/allowed.ts"));
        Assert.Equal(Lines(RichText.Allowed), Lines(Read(source, "allowedHtml")));
        Assert.Equal(Lines(RichText.Choices), Lines(Read(source, "allowedChoices")));
    }

    private static List<string> Lines(IReadOnlyDictionary<string, string[]> list) => [.. list.Select(one => $"{one.Key}: {string.Join(' ', one.Value)}").Order(StringComparer.Ordinal)];

    private static Dictionary<string, string[]> Read(string source, string name)
    {
        var start = source.IndexOf($"{name} = {{", StringComparison.Ordinal);
        var list = source[start..source.IndexOf("} as const", start, StringComparison.Ordinal)];
        return Entries().Matches(list).ToDictionary(one => one.Groups[1].Value, one => Words().Matches(one.Groups[2].Value).Select(word => word.Groups[1].Value).ToArray());
    }

    [GeneratedRegex(@"'?([\w-]+)'?: \[([^\]]*)\]")]
    private static partial Regex Entries();
    [GeneratedRegex("'([^']+)'")]
    private static partial Regex Words();

    private static string Root()
    {
        var folder = new DirectoryInfo(AppContext.BaseDirectory);
        while (!File.Exists(Path.Combine(folder.FullName, "Lozema.slnx")))
            folder = folder.Parent!;
        return folder.FullName;
    }
}
