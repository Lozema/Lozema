using System.ComponentModel;
using System.Globalization;
using System.Reflection;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.Json.Schema;
using System.Text.Json.Serialization;
using System.Text.Json.Serialization.Metadata;
using Lozema.AspNetCore.Metadata;
using Lozema.Bridge.Metadata;
using Microsoft.Extensions.DependencyInjection;
using Serenity;
using Serenity.Abstractions;
using Serenity.ComponentModel;
using Serenity.Data;
using Serenity.Data.Mapping;
using Serenity.PropertyGrid;
using Serenity.Reflection;
using Serenity.Services;
using Xunit;

namespace Lozema.Admin.Tests;

/// <summary>CX-50 and CX-56: what C# defines for the admin framework is given to other pages, with rights and texts.</summary>
public sealed class MetadataTests(AdminServer server)
{
    private const string Open = "Trial:Open";
    private const string SeeCost = "Trial:SeeCost";
    private const string ChangePrice = "Trial:ChangePrice";

    [FormScript("Trial.Product", Permission = Open)]
    private sealed class ProductForm
    {
        [Category("Basics"), DisplayText("Name"), Required, MaxLength(80), Hint("As customers read it")]
        public string? Name { get; set; }

        [DisplayText("Price"), UpdatePermission(ChangePrice), DecimalEditor(MinValue = "0", MaxValue = "999.99", Decimals = 2)]
        public decimal? Price { get; set; }

        [DisplayText("Cost"), ReadPermission(SeeCost)]
        public decimal? Cost { get; set; }

        [Category("More"), DisplayText("Notes"), TextAreaEditor(Rows = 3)]
        public string? Notes { get; set; }
    }

    [EnumKey("Trial.State")]
    private enum State
    {
        [Description("New")] New = 1,
        [Description("Sold out"), Tone(ChoiceTone.Danger)] SoldOut = 5,
    }

    [ColumnsScript("Trial.Product", Permission = Open)]
    private sealed class ProductColumns
    {
        [DisplayText("Name"), SortOrder(2), QuickFilter]
        public string? Name { get; set; }

        [DisplayText("State"), SortOrder(1, descending: true)]
        public State? State { get; set; }

        [DisplayText("Price"), DisplayFormat("#,##0.00"), Currency("SAR")]
        public decimal? Price { get; set; }

        [DisplayText("Pieces"), DisplayFormat("#,##0"), NotFilterable, Measure(MeasureKind.Sum, MeasureKind.Average)]
        public int? Pieces { get; set; }

        [DisplayText("Cost"), ReadPermission(SeeCost)]
        public decimal? Cost { get; set; }
    }

    [FormScript("Trial.Rules", Permission = Open), MetadataExtension("tone", "calm")]
    private sealed class RulesForm
    {
        [System.ComponentModel.DataAnnotations.StringLength(9, MinimumLength = 3), System.ComponentModel.DataAnnotations.RegularExpression("[A-Z]+", ErrorMessage = "Capital letters only"), Updatable(false)]
        public string? Code { get; set; }

        [EmailAddressEditor, Wide, MetadataExtension("example", "a@example.com")]
        public string? Email { get; set; }

        [System.ComponentModel.DataAnnotations.Range(1, 9), Insertable(false)]
        public int? Rank { get; set; }

        [Control("palette")]
        public string? Color { get; set; }
    }

    [FormScript("Trial.OfRow"), BasedOnRow(typeof(Sales.ProductRow), CheckNames = true)]
    private sealed class OfRowForm
    {
        public string? Code { get; set; }
        public int? CategoryId { get; set; }
        public decimal? Cost { get; set; }
    }

    [FormScript("Trial.Open")]
    private sealed class WithoutRight
    {
        public string? Name { get; set; }
    }

    private sealed class Rights(params string[] own) : IPermissionService
    {
        public bool HasPermission(string permission) => own.Contains(permission, StringComparer.Ordinal);
    }

    private sealed class TrialTypes(ITypeSource real) : ITypeSource
    {
        public IEnumerable<Type> GetTypes() => [.. real.GetTypes(), typeof(ProductForm), typeof(ProductColumns), typeof(State), typeof(WithoutRight), typeof(RulesForm), typeof(OfRowForm)];
        public IEnumerable<Type> GetTypesWithInterface(Type type) => real.GetTypesWithInterface(type);
        public IEnumerable<Type> GetTypesWithAttribute(Type type) => GetTypes().Where(one => one.GetCustomAttribute(type) is not null);
        public IEnumerable<Attribute> GetAssemblyAttributes(Type type) => real.GetAssemblyAttributes(type);
    }

    /// <summary>An application collects the words of its classes when it starts. These classes are not of one, so their words stand here.</summary>
    private sealed class Words(ITextLocalizer real) : ITextLocalizer
    {
        private static readonly Dictionary<string, string> Own = new(StringComparer.Ordinal)
        {
            ["Forms.Trial.Product.Name"] = "Name of the product", ["Forms.Trial.Product.Name_Hint"] = "As customers read it", ["Forms.Trial.Product.Categories.Basics"] = "Basics",
        };

        public string? TryGet(string key) => Own.GetValueOrDefault(key) ?? real.TryGet(key);
    }

    private MetadataEngine For(params string[] rights) => new([new FrameworkMetadata(
        new TrialTypes(server.Services.GetRequiredService<ITypeSource>()), server.Services.GetRequiredService<IPropertyItemProvider>(),
        new Rights(rights), new Words(server.Services.GetRequiredService<ITextLocalizer>()))]);

    [Fact]
    public void A_form_gives_its_fields_with_names_sections_and_limits()
    {
        var form = For(Open, SeeCost, ChangePrice).Form("Trial.Product")!;
        Assert.Equal(["Name", "Price", "Cost", "Notes"], form.Fields.Select(field => field.Name));
        var name = form.Fields[0];
        Assert.Equal(("Name of the product", FieldKind.Text, "Basics", "As customers read it", 80, true, false), (name.Label, name.Kind, name.Section, name.Hint, name.Longest, name.Required, name.ReadOnly));
        Assert.Equal((0m, 999.99m, 2), (form.Fields[1].Least, form.Fields[1].Most, form.Fields[1].Decimals));
        /* A field without words shows its name and never the key of the missing text. */
        Assert.Equal("Notes", form.Fields[3].Label);
        Assert.Equal([FieldKind.Text, FieldKind.Number, FieldKind.Number, FieldKind.LongText], form.Fields.Select(field => field.Kind));
    }

    [Fact]
    public void A_field_that_may_not_be_read_is_absent_and_one_that_may_not_be_changed_is_read_only()
    {
        var form = For(Open).Form("Trial.Product")!;
        Assert.DoesNotContain(form.Fields, field => field.Name == "Cost");
        Assert.DoesNotContain("Cost", JsonSerializer.Serialize(form), StringComparison.Ordinal);
        Assert.True(form.Fields.Single(field => field.Name == "Price").ReadOnly);
        Assert.False(form.Fields.Single(field => field.Name == "Name").ReadOnly);
    }

    [Fact]
    public void A_list_says_its_order_its_filters_its_digits_and_the_values_of_a_choice()
    {
        var list = For(Open).List("Trial.Product")!;
        Assert.Equal(["Name", "State", "Price", "Pieces"], list.Fields.Select(field => field.Name));
        Assert.Equal([2, -1, null, null], list.Fields.Select(field => field.SortOrder));
        Assert.Equal([(true, true), (true, false), (true, false), (false, false)], list.Fields.Select(field => (field.Filterable, field.FilterFirst)));
        Assert.Equal([null, null, 2, 0], list.Fields.Select(field => field.Decimals));
        Assert.Equal((FieldKind.Choice, FieldKind.Number), (list.Fields[1].Kind, list.Fields[2].Kind));
        Assert.Equal((null, "SAR"), (list.Fields[0].Currency, list.Fields[2].Currency));
        Assert.Null(list.Fields[2].Measures);
        Assert.Equal([MeasureKind.Sum, MeasureKind.Average], list.Fields[3].Measures!);
        Assert.Equal([new(1, "New"), new(5, "Sold out") { Tone = ChoiceTone.Danger }], list.Fields[1].Choices!);
    }

    [Fact]
    public void Who_may_not_open_it_learns_as_little_as_about_one_that_is_not_there()
    {
        Assert.Null(For().Form("Trial.Product"));
        Assert.Null(For(Open).Form("Trial.Missing"));
        Assert.Null(For(Open).Form("Trial.Open"));
    }

    [Fact]
    public void The_form_and_the_list_of_the_application_come_without_a_second_description()
    {
        var all = For(Texts.TextPermissions.Translate);
        Assert.Equal(["Key", "Arabic", "English"], all.Form("Texts.Text")!.Fields.Select(field => field.Name));
        Assert.Equal(FieldKind.LongText, all.Form("Texts.Text")!.Fields[1].Kind);
        var before = CultureInfo.CurrentUICulture;
        try
        {
            CultureInfo.CurrentUICulture = CultureInfo.GetCultureInfo("ar");
            Assert.Equal("مفتاح النص", all.Form("Texts.Text")!.Fields[0].Label);
            CultureInfo.CurrentUICulture = CultureInfo.GetCultureInfo("en");
            Assert.DoesNotContain("مفتاح", all.Form("Texts.Text")!.Fields[0].Label, StringComparison.Ordinal);
        }
        finally
        {
            CultureInfo.CurrentUICulture = before;
        }
        var list = all.List("Texts.Text")!;
        Assert.Equal(270, list.Fields[0].Width);
        Assert.False(list.Fields.Single(field => field.Name == "State").Sortable);
    }

    [Fact]
    public void Rules_controls_and_extensions_come_from_the_attributes_that_stand_there()
    {
        var form = For(Open).Form("Trial.Rules")!;
        var (code, email, rank, color) = (form.Fields[0], form.Fields[1], form.Fields[2], form.Fields[3]);
        Assert.Equal((3, 9, "[A-Z]+", "Capital letters only"), (code.Shortest, code.Longest, code.Pattern, code.PatternHint));
        Assert.Equal((true, true, false), (code.ReadOnly, code.SetOnce, code.SetLater));
        Assert.Equal(TextShape.Email, email.Shape);
        Assert.Equal("example=a@example.com, wide=True", string.Join(", ", email.Extensions!.OrderBy(one => one.Key, StringComparer.Ordinal).Select(one => $"{one.Key}={one.Value}")));
        Assert.Equal((1m, 9m, false, true), (rank.Least, rank.Most, rank.ReadOnly, rank.SetLater));
        Assert.Equal("palette", color.Control);
        Assert.Equal("calm", form.Extensions!["tone"]);
    }

    [Fact]
    public void A_form_of_a_row_takes_its_rights_its_relations_and_its_limits_from_the_row()
    {
        var form = For(Sales.ProductPermissions.View, Sales.ProductPermissions.Edit, Sales.ProductPermissions.Edit + "&" + Sales.ProductPermissions.Price).Form("Trial.OfRow")!;
        /* The cost is behind a right of its own, which stands on the row. */
        Assert.Equal(["Code", "CategoryId"], form.Fields.Select(one => one.Name));
        Assert.Equal(new DescribedRelation("Sales.Category") { By = "CategoryArabicName" }, form.Fields[1].Relation);
        Assert.Equal((FieldKind.Choice, true), (form.Fields[1].Kind, form.Fields[1].Required));
        Assert.Equal(("ProductId", true, true), (form.IdField, form.Rights!.Create, form.Rights.Change));
        var reader = For(Sales.ProductPermissions.View).Form("Trial.OfRow")!;
        Assert.False(reader.Rights!.Create || reader.Rights.Change || reader.Rights.Remove);
        Assert.All(reader.Fields, one => Assert.True(one.ReadOnly && !one.SetOnce));
        Assert.Null(For(Open).Form("Trial.OfRow"));
    }

    [Fact]
    public async Task Conditions_of_a_page_become_those_of_the_framework_and_only_what_is_offered_passes()
    {
        var folder = new DirectoryInfo(AppContext.BaseDirectory);
        while (!File.Exists(Path.Combine(folder!.FullName, "pnpm-lock.yaml"))) folder = folder.Parent;
        var given = JsonNode.Parse(await File.ReadAllTextAsync(Path.Combine(folder.FullName, "tests/description/filters.json"), TestContext.Current.CancellationToken))!;
        var list = given["list"].Deserialize<DescribedData>(MetadataEndpoints.Json)!;
        foreach (var one in given["cases"]!.AsArray())
        {
            var filter = one!["filter"].Deserialize<ListFilter>(MetadataEndpoints.Json)!;
            Assert.Equal(JSON.Stringify(JSON.Parse<BaseCriteria>(one["criteria"]!.ToJsonString())), JSON.Stringify(FrameworkQuestions.ToCriteria([filter], list)));
        }
        foreach (var one in given["refused"]!.AsArray())
        {
            var filter = one.Deserialize<ListFilter>(MetadataEndpoints.Json)!;
            Assert.False(ListQuestion.AreOffered([filter], list), one!.ToJsonString());
            Assert.Throws<ValidationError>(() => FrameworkQuestions.ToCriteria([filter], list));
        }
        var question = new ListQuestion("desk", [], [new("Price", true), new("Name", false)], 20, 10);
        var request = question.ToRequest(list);
        Assert.Equal(("desk", 20, 10, "Price DESC, Name"), (request.ContainsText, request.Skip, request.Take, string.Join(", ", request.Sort!.Select(one => one.Field + (one.Descending ? " DESC" : "")))));
        Assert.Null(request.Criteria);
        foreach (var wrong in new[] { question with { Sort = [new("Since", false)] }, question with { Take = 0 }, question with { Take = 5000 }, question with { Skip = -1 } })
            Assert.Throws<ValidationError>(() => wrong.ToRequest(list));
    }

    /// <summary>The addresses, with the real rows of the application.</summary>
    [Fact]
    public async Task A_page_reads_the_form_of_a_row_over_the_address_with_the_rights_and_the_language_of_its_reader()
    {
        using var editor = await server.PersonAsync(Sales.ProductPermissions.Edit);
        using var reader = await server.PersonAsync(Sales.ProductPermissions.View);
        using var other = await server.PersonAsync(AdminServer.OtherRight);
        using var stranger = server.Browser();
        var form = await ReadAsync(editor, "/api/metadata/v1/forms/Sales.Category");
        Assert.Equal(["ArabicName", "EnglishName", "ParentId"], form.List("fields").Select(one => one.Text("name")));
        Assert.Equal((1, "Sales.Category", "CategoryId", "ArabicName"), (form.Number("version"), form.Text("key"), form.Text("idField"), form.Text("nameField")));
        var name = form.List("fields")[0];
        Assert.Equal(("الاسم بالعربية", "text", 100, "ar"), (name.Text("label"), name.Text("kind"), name.Number("longest"), name.GetProperty("extensions").Text("writtenIn")));
        Assert.Equal("بدونه يظهر الاسم العربي.", form.List("fields")[1].Text("hint"));
        Assert.Equal("place", form.List("fields")[2].Text("control"));
        Assert.True(name.GetProperty("required").GetBoolean() && form.GetProperty("rights").GetProperty("change").GetBoolean() && !name.GetProperty("readOnly").GetBoolean());
        reader.Browser.DefaultRequestHeaders.Add(Host.Identity.SavedLanguage.OnceHeader, "en");
        Assert.Equal(["Name in Arabic", "Name in English"], (await ReadAsync(reader, "/api/metadata/v1/forms/Sales.Category")).List("fields").Take(2).Select(one => one.Text("label")));
        Assert.Equal("Without it the Arabic name is shown.", (await ReadAsync(reader, "/api/metadata/v1/forms/Sales.Category")).List("fields")[1].Text("hint"));
        Assert.All((await ReadAsync(reader, "/api/metadata/v1/forms/Sales.Category")).List("fields"), one => Assert.True(one.GetProperty("readOnly").GetBoolean()));

        /* A row that nobody marked, one that is not there, and one without the right give the same answer. */
        foreach (var (who, path) in new[] { (editor, "forms/Administration.User"), (editor, "lists/Sales.ProductPicture"), (editor, "forms/No.Such"), (other, "forms/Sales.Category"), (other, "lists/Sales.Category") })
        {
            using var none = await who.GetAsync($"/api/metadata/v1/{path}");
            Assert.Equal(System.Net.HttpStatusCode.NotFound, none.StatusCode);
        }
        using (var outside = await stranger.GetAsync(new Uri("/api/metadata/v1/forms/Sales.Category", UriKind.Relative), TestContext.Current.CancellationToken))
            Assert.False(outside.IsSuccessStatusCode);

        Assert.Contains("Sales.Category", (await ReadAsync(reader, "/api/metadata/v1/")).List("lists").Select(one => one.Text("key")));
        Assert.Empty((await ReadAsync(other, "/api/metadata/v1/")).List("forms"));
        /* What the server alone needs is in no answer. */
        var list = await ReadAsync(reader, "/api/metadata/v1/lists/Inventory.Warehouse");
        Assert.Equal(["ArabicName", "EnglishName", "Code", "IsDefault", "IsActive", "OnHand", "Reserved"], list.List("fields").Select(one => one.Text("name")));
        Assert.DoesNotContain("Serenity", list.ToString(), StringComparison.OrdinalIgnoreCase);
    }

    [Fact]
    public async Task The_forms_of_the_application_say_who_may_change_what()
    {
        using var editor = await server.PersonAsync(Sales.ProductPermissions.Edit);
        using var priced = await server.PersonAsync(Sales.ProductPermissions.Edit, Sales.ProductPermissions.Price, Sales.ProductPermissions.Cost, Sales.ProductPermissions.Stock);
        using var seller = await server.PersonAsync(Sales.OrderPermissions.Edit);
        using var admin = await server.AdministratorAsync();
        static JsonElement Field(JsonElement form, string name) => form.List("fields").Single(one => one.Text("name") == name);
        static bool Is(JsonElement field, string mark) => field.TryGetProperty(mark, out var value) && value.GetBoolean();

        /* Without the right to prices and stock they are only read, and the cost is not even named. */
        var plain = await ReadAsync(editor, "/api/metadata/v1/forms/Sales.Product");
        Assert.DoesNotContain("Cost", plain.List("fields").Select(one => one.Text("name")));
        Assert.Equal((false, true, true, true), (Is(Field(plain, "ArabicName"), "readOnly"), Is(Field(plain, "Price"), "readOnly"), Is(Field(plain, "TaxRate"), "readOnly"), Is(Field(plain, "LowStockLimit"), "readOnly")));
        var full = await ReadAsync(priced, "/api/metadata/v1/forms/Sales.Product");
        Assert.True(Is(Field(await ReadAsync(admin, "/api/metadata/v1/lists/Sales.Order"), "OrderId"), "identifies"));
        Assert.Equal("حرفان لاتينيان ثم شرطة ثم 3 إلى 6 أرقام، مثل FU-1007.", Field(full, "Code").Text("hint"));
        Assert.Equal(("SAR", 2, 0, 9_999_999_999.99m), (Field(full, "Price").Text("currency"), Field(full, "Price").Number("decimals"), Field(full, "Price").Number("least"), Field(full, "Price").GetProperty("most").GetDecimal()));
        Assert.Equal([(15, "15%"), (0, "معفى")], Field(full, "TaxRate").List("choices").Select(one => (one.Number("value"), one.Text("text"))));
        Assert.Equal(["draft", "active", "stopped"], Field(full, "Status").List("choices").Select(one => one.Text("value")));
        Assert.Equal(("draft", 15, 0), (Field(full, "Status").Text("initial"), Field(full, "TaxRate").Number("initial"), Field(full, "OpeningStock").Number("initial")));
        /* The opening quantity is given once, with the new product. */
        Assert.True(Is(Field(full, "OpeningStock"), "setOnce"));

        /* A draft is written by its own service. The row stays closed, so it has no form. */
        var draft = await ReadAsync(seller, "/api/metadata/v1/forms/Sales.OrderDraft");
        Assert.All(draft.List("fields"), one => Assert.False(Is(one, "readOnly")));
        Assert.Equal((200, 100, "email", "ar"), (Field(draft, "CustomerName").Number("longest"), Field(draft, "CustomerEmail").Number("longest"), Field(draft, "CustomerEmail").Text("shape"), Field(draft, "CustomerLanguage").Text("initial")));
        Assert.Equal((true, true, false), (Is(Field(draft, "CustomerName"), "required"), Is(Field(draft, "Payment"), "required"), Is(Field(draft, "Discount"), "required")));
        using (var none = await seller.GetAsync("/api/metadata/v1/forms/Sales.Order"))
            Assert.Equal(System.Net.HttpStatusCode.NotFound, none.StatusCode);
        using (var none = await editor.GetAsync("/api/metadata/v1/forms/Sales.OrderDraft"))
            Assert.Equal(System.Net.HttpStatusCode.NotFound, none.StatusCode);

        /* Nothing of a password is in the form of an account. The key of a role never changes. */
        Assert.Equal(["DisplayName", "Username", "Email"], (await ReadAsync(admin, "/api/metadata/v1/forms/Administration.User")).List("fields").Select(one => one.Text("name")));
        Assert.Equal(["DisplayName", "Email", "Language"], (await ReadAsync(admin, "/api/metadata/v1/forms/Administration.Invitation")).List("fields").Select(one => one.Text("name")));
        Assert.True(Is(Field(await ReadAsync(admin, "/api/metadata/v1/forms/Administration.Role"), "RoleKey"), "setOnce"));
    }

    [Fact]
    public async Task Every_save_is_held_to_the_definition_whatever_the_page_checked()
    {
        using var admin = await server.AdministratorAsync();
        var refused = await AdminServer.CallAsync(admin.Browser, "/Services/Inventory/Warehouse/Create", """{"Entity":{"Code":"رمز","ArabicName":"مستودع بلا رمز صحيح"}}""");
        var error = JsonDocument.Parse(await refused.Content.ReadAsStringAsync(TestContext.Current.CancellationToken)).RootElement.GetProperty("Error");
        Assert.Equal(("NotPattern", "Code", "الرمز من 2 إلى 12 حرفًا لاتينيًا أو رقمًا أو شرطة، مثل RUH-1."), (error.Text("Code"), error.Text("Arguments"), error.Text("Message")));
        refused.Dispose();
        await admin.OkAsync("Inventory/Warehouse/Create", new { Entity = new { Code = " md-77 ", ArabicName = Together.Unique("مستودع") } });
    }

    /// <summary>Write docs/modules/metadata-v1.openapi.json again with LOZEMA_WRITE_TYPES=1. A change there is a change for whoever builds on the address.</summary>
    [Fact]
    public async Task The_document_of_the_addresses_is_the_one_that_is_kept()
    {
        using var reader = await server.PersonAsync(Sales.ProductPermissions.View);
        var found = await ReadAsync(reader, "/api/metadata/v1/openapi.json");
        Assert.Equal(["/api/metadata/v1", "/api/metadata/v1/forms/{key}", "/api/metadata/v1/lists/{key}"], found.GetProperty("paths").EnumerateObject().Select(one => one.Name.TrimEnd('/')).Order(StringComparer.Ordinal));
        var node = JsonNode.Parse(found.GetRawText())!.AsObject();
        node.Remove("servers");
        var wanted = node.ToJsonString(new() { WriteIndented = true, Encoder = System.Text.Encodings.Web.JavaScriptEncoder.UnsafeRelaxedJsonEscaping }).ReplaceLineEndings("\n") + "\n";
        var folder = new DirectoryInfo(AppContext.BaseDirectory);
        while (!File.Exists(Path.Combine(folder!.FullName, "pnpm-lock.yaml"))) folder = folder.Parent;
        var file = Path.Combine(folder.FullName, "docs/modules/metadata-v1.openapi.json");
        if (Environment.GetEnvironmentVariable("LOZEMA_WRITE_TYPES") == "1")
            await File.WriteAllTextAsync(file, wanted, TestContext.Current.CancellationToken);
        Assert.Equal(wanted, await File.ReadAllTextAsync(file, TestContext.Current.CancellationToken));
    }

    private static async Task<JsonElement> ReadAsync(Colleague who, string path)
    {
        using var answer = await who.GetAsync(path);
        Assert.Equal(System.Net.HttpStatusCode.OK, answer.StatusCode);
        return JsonDocument.Parse(await answer.Content.ReadAsStringAsync(TestContext.Current.CancellationToken)).RootElement;
    }

    /// <summary>The types of the page are written from the records of C#. Write them again with LOZEMA_WRITE_TYPES=1.</summary>
    [Fact]
    public async Task The_types_for_the_page_are_those_of_the_server()
    {
        var folder = new DirectoryInfo(AppContext.BaseDirectory);
        while (!File.Exists(Path.Combine(folder!.FullName, "pnpm-lock.yaml"))) folder = folder.Parent;
        var file = Path.Combine(folder.FullName, "src/Lozema.React/description/types.ts");
        var wanted = TypesOf(typeof(DescribedData), typeof(DescribedField), typeof(DescribedChoice), typeof(DescribedRelation), typeof(DescribedRights), typeof(DescribedNames), typeof(DescribedName), typeof(ListQuestion), typeof(ListFilter), typeof(ListOrder), typeof(ChartQuestion), typeof(ChartPart));
        if (Environment.GetEnvironmentVariable("LOZEMA_WRITE_TYPES") == "1")
            await File.WriteAllTextAsync(file, wanted, TestContext.Current.CancellationToken);
        Assert.Equal(wanted, await File.ReadAllTextAsync(file, TestContext.Current.CancellationToken));
    }

    private static string TypesOf(params Type[] types)
    {
        var text = new StringBuilder("/* Made from the records in src/Lozema.AspNetCore/metadata by MetadataTests. Do not change it by hand. */\n");
        var web = new JsonSerializerOptions(JsonSerializerDefaults.Web) { RespectNullableAnnotations = true, NumberHandling = JsonNumberHandling.Strict, TypeInfoResolver = new DefaultJsonTypeInfoResolver() };
        /* A converter of our own says nothing about what it writes. */
        var known = new JsonSchemaExporterOptions { TransformSchemaNode = (context, node) => context.TypeInfo.Type == typeof(ChoiceValue) ? new JsonObject { ["type"] = new JsonArray("string", "integer") } : node };
        foreach (var type in types)
        {
            text.Append("export interface ").Append(type.Name).Append(" {\n");
            var schema = web.GetJsonSchemaAsNode(type, known);
            /* A server may leave out what is empty. */
            var always = schema["required"]!.AsArray().Select(one => (string)one!).ToHashSet(StringComparer.Ordinal);
            foreach (var (name, one) in schema["properties"]!.AsObject())
                text.Append("  ").Append(name).Append(always.Contains(name) ? ": " : "?: ").Append(TypeOf(one!, types)).Append(";\n");
            text.Append("}\n");
        }
        return text.ToString();
    }

    private static bool Same(JsonNode node, Type type) => node is JsonObject && node["properties"] is JsonObject own && own.Select(one => one.Key).SequenceEqual(type.GetProperties().Where(one => one.Name != "EqualityContract").Select(one => JsonNamingPolicy.CamelCase.ConvertName(one.Name)));

    private static string TypeOf(JsonNode node, Type[] types)
    {
        if (node is JsonValue) return "unknown";
        /* A type that stands there twice is written once. */
        if ((string?)node["$ref"] is { } way) return TypeOf(way.Split('/').Skip(1).Aggregate(node.Root, (at, step) => at is JsonArray list ? list[int.Parse(step, CultureInfo.InvariantCulture)]! : at[step]!), types);
        if (node["enum"] is JsonArray names) return string.Join(" | ", names.Select(name => name is null ? "null" : $"'{(string)name!}'"));
        if (types.FirstOrDefault(type => Same(node, type)) is { } own) return $"{own.Name}{(node["type"] is JsonArray ? " | null" : "")}";
        var kinds = node["type"] is JsonArray several ? [.. several.Select(one => (string)one!)] : new[] { (string)node["type"]! };
        return string.Join(" | ", kinds.Select(kind => kind switch
        {
            "integer" or "number" => "number",
            "array" => node["items"]!["enum"] is null ? $"{TypeOf(node["items"]!, types).Replace(" | null", "", StringComparison.Ordinal)}[]" : $"({TypeOf(node["items"]!, types)})[]",
            "object" => "Record<string, unknown>",
            _ => kind,
        }).Distinct());
    }
}
