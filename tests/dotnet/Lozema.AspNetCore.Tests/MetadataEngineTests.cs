using System.Text.Json;
using System.Text.Json.Nodes;
using Lozema.AspNetCore.Metadata;
using Xunit;

namespace Lozema.AspNetCore.Tests;

/// <summary>CX-56: the engine works with any adapter. The one here reads a dictionary, and no admin framework is near.</summary>
public sealed class MetadataEngineTests
{
    private sealed class Shelf(params string[] rights) : IMetadataAdapter
    {
        public Dictionary<(MetadataKind, string), DefinedData> All { get; } = [];
        public string Language { get; set; } = "en";
        public int Asked { get; private set; }

        public IEnumerable<string> Keys(MetadataKind kind) => All.Keys.Where(one => one.Item1 == kind).Select(one => one.Item2);

        public DefinedData? Find(MetadataKind kind, string key)
        {
            Asked++;
            return All.GetValueOrDefault((kind, key));
        }

        public bool HasRight(string right) => rights.Contains(right, StringComparer.Ordinal);

        public string? TextOf(string text) => text == "none" ? null : $"{Language}:{text}";
    }

    private static DefinedField Text(string name) => new(new(name, name, FieldKind.Text));

    private static DefinedData Book(params DefinedField[] fields) => new("read", new(1, "Book", []) { Label = "books", IdField = "Id" }, fields) { Rights = new("add", "change", null) };

    private static MetadataEngine With(Shelf shelf, params DefinedField[] fields)
    {
        shelf.All[(MetadataKind.Form, "Book")] = Book(fields);
        return new([shelf]);
    }

    [Fact]
    public void The_library_needs_no_admin_framework() =>
        Assert.DoesNotContain(typeof(MetadataEngine).Assembly.GetReferencedAssemblies(), one => one.Name!.StartsWith("Serenity", StringComparison.OrdinalIgnoreCase));

    [Fact]
    public void Texts_are_those_of_the_moment_and_the_definition_is_read_once()
    {
        var shelf = new Shelf("read");
        var engine = With(shelf, new DefinedField(new("Title", "title", FieldKind.Text) { Hint = "none" }), new DefinedField(new("Kind", "none", FieldKind.Choice)) { Choices = () => [new(1, shelf.Language)] });
        var english = engine.Form("Book")!;
        shelf.Language = "ar";
        var arabic = engine.Form("Book")!;
        Assert.Equal(("en:books", "ar:books"), (english.Label, arabic.Label));
        Assert.Equal(("en:title", "ar:title", null), (english.Fields[0].Label, arabic.Fields[0].Label, english.Fields[0].Hint));
        Assert.Equal(("Kind", "en", "ar"), (english.Fields[1].Label, english.Fields[1].Choices![0].Text, arabic.Fields[1].Choices![0].Text));
        Assert.Equal(1, shelf.Asked);
    }

    [Theory]
    [InlineData("read,add,change", false, false, false)]
    [InlineData("read,add", true, true, false)]
    [InlineData("read,change", false, false, true)]
    [InlineData("read", true, false, false)]
    public void Rights_on_the_record_count_for_each_field(string rights, bool readOnly, bool setOnce, bool setLater)
    {
        var form = With(new(rights.Split(',')), Text("Title")).Form("Book")!;
        Assert.Equal((readOnly, setOnce, setLater), (form.Fields[0].ReadOnly, form.Fields[0].SetOnce, form.Fields[0].SetLater));
        Assert.False(form.Rights!.Remove);
    }

    [Fact]
    public void What_may_not_be_seen_is_absent_and_a_definition_without_a_right_is_for_nobody()
    {
        var shelf = new Shelf("read", "change");
        var engine = With(shelf, Text("Title"), Text("Cost") with { ReadRight = "cost" }, Text("Shelf") with { ChangeRight = "move" });
        shelf.All[(MetadataKind.Form, "Open")] = Book(Text("Title")) with { ReadRight = null };
        shelf.All[(MetadataKind.Form, "Secret")] = Book(Text("Title")) with { ReadRight = "secret" };
        Assert.Equal([("Title", false), ("Shelf", true)], engine.Form("Book")!.Fields.Select(one => (one.Name, one.ReadOnly)));
        Assert.Equal([null, null, null, null], new[] { engine.Form("Open"), engine.Form("Secret"), engine.Form("Missing"), engine.List("Book") });
        Assert.Equal(["Book"], engine.Names().Forms.Select(one => one.Key));
        Assert.Empty(engine.Names().Lists);
    }

    [Fact]
    public void The_server_finds_what_a_page_must_not_send()
    {
        var engine = With(new("read", "add", "change"), new DefinedField(new("Title", "Title", FieldKind.Text) { Required = true, Longest = 3 }), new DefinedField(new("Code", "Code", FieldKind.Text) { SetOnce = true, Required = true }),
            Text("Cost") with { ReadRight = "cost" }, new DefinedField(new("Total", "Total", FieldKind.Number) { ReadOnly = true }));
        Assert.Equal([new("Title", FormProblemKind.Missing), new FormProblem("Code", FormProblemKind.Missing)], engine.Check("Book", [], isNew: true));
        Assert.Empty(engine.Check("Book", new() { ["Title"] = "abc", ["Code"] = "1" }, isNew: true));
        /* A field that stays as it is need not be sent. */
        Assert.Empty(engine.Check("Book", new() { ["Id"] = 7, ["Title"] = "abc" }, isNew: false));
        Assert.Equal([new("Code", FormProblemKind.NotAllowed), new("Cost", FormProblemKind.NotAllowed), new("Total", FormProblemKind.NotAllowed), new("Owner", FormProblemKind.NotAllowed), new FormProblem("Title", FormProblemKind.TooLong, 3)],
            engine.Check("Book", new() { ["Title"] = "abcd", ["Code"] = "2", ["Cost"] = 1, ["Total"] = 1, ["Owner"] = "me" }, isNew: false));
        Assert.Equal([new FormProblem("", FormProblemKind.NotAllowed)], With(new("read"), Text("Title")).Check("Book", new() { ["Title"] = "a" }, isNew: false));
        Assert.Equal([new FormProblem("", FormProblemKind.NotAllowed)], engine.Check("Missing", [], isNew: true));
        /* A service that checked the rights itself asks for the limits alone. */
        Assert.Equal([new FormProblem("Title", FormProblemKind.TooLong, 3)], engine.CheckLimits("Book", new() { ["Title"] = "abcd", ["Total"] = 5 }));
        Assert.Empty(engine.CheckLimits("Missing", new() { ["Title"] = "abcd" }));
    }

    [Fact]
    public void Two_adapters_stand_beside_each_other_and_the_first_answers()
    {
        var (first, second) = (new Shelf("read") { Language = "new" }, new Shelf("read") { Language = "old" });
        first.All[(MetadataKind.List, "Book")] = Book(Text("Title"));
        second.All[(MetadataKind.List, "Book")] = Book(Text("Other"));
        second.All[(MetadataKind.List, "Pen")] = Book(Text("Ink"));
        var engine = new MetadataEngine([first, second]);
        Assert.Equal(("new:Title", "old:Ink"), (engine.List("Book")!.Fields[0].Label, engine.List("Pen")!.Fields[0].Label));
        Assert.Equal(2, engine.Names().Lists.Count);
    }

    [Fact]
    public void Every_problem_has_words_in_both_languages()
    {
        var before = System.Globalization.CultureInfo.CurrentUICulture;
        try
        {
            foreach (var language in new[] { "ar", "en" })
            {
                System.Globalization.CultureInfo.CurrentUICulture = new(language);
                var words = Enum.GetValues<FormProblemKind>().Select(kind => FormWords.Of(new("a", kind, 1234.5m))).ToList();
                Assert.Equal(words.Count, words.Distinct().Count());
                Assert.All(words, one => Assert.Equal(language == "ar", one.Any(letter => letter is >= '\u0600' and <= '\u06ff')));
            }
            Assert.Equal("Capital letters", FormWords.Of(new("a", FormProblemKind.NotPattern), new("a", "A", FieldKind.Text) { PatternHint = "Capital letters" }));
        }
        finally
        {
            System.Globalization.CultureInfo.CurrentUICulture = before;
        }
    }

    /// <summary>A page may write what it does not need as null or leave it out.</summary>
    [Fact]
    public void The_contract_is_read_back_as_it_was_written()
    {
        var data = With(new("read", "change"), new DefinedField(new("Kind", "Kind", FieldKind.Choice) { Relation = new("Shop.Kind") { By = "KindName" }, Extensions = new Dictionary<string, object> { ["wide"] = true } }) { Choices = () => [new(0, "None") { Tone = ChoiceTone.Warning }] }).Form("Book")!;
        var text = JsonSerializer.Serialize(data, MetadataEndpoints.Json);
        Assert.DoesNotContain("null", text, StringComparison.Ordinal);
        Assert.Equal(0, (int?)JsonNode.Parse(text)!["fields"]![0]!["choices"]![0]!["value"]);
        Assert.Equal(text, JsonSerializer.Serialize(JsonSerializer.Deserialize<DescribedData>(text, MetadataEndpoints.Json), MetadataEndpoints.Json));
    }
}
