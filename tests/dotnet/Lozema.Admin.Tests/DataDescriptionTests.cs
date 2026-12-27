using System.ComponentModel;
using System.Globalization;
using System.Reflection;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.Json.Schema;
using System.Text.Json.Serialization;
using System.Text.Json.Serialization.Metadata;
using Lozema.AspNetCore.Descriptions;
using Lozema.Bridge.Descriptions;
using Microsoft.Extensions.DependencyInjection;
using Serenity;
using Serenity.Abstractions;
using Serenity.ComponentModel;
using Serenity.Data;
using Serenity.Data.Mapping;
using Serenity.PropertyGrid;
using Serenity.Reflection;
using Xunit;

namespace Lozema.Admin.Tests;

/// <summary>CX-50, the trial: what C# defines for the admin framework is given to other pages, with rights and texts.</summary>
public sealed class DataDescriptionTests(AdminServer server)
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
        [Description("Sold out")] SoldOut = 5,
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
        public IEnumerable<Type> GetTypes() => [.. real.GetTypes(), typeof(ProductForm), typeof(ProductColumns), typeof(State), typeof(WithoutRight)];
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

    private DataDescriptions For(params string[] rights) => new(
        new TrialTypes(server.Services.GetRequiredService<ITypeSource>()), server.Services.GetRequiredService<IPropertyItemProvider>(),
        new Rights(rights), new Words(server.Services.GetRequiredService<ITextLocalizer>()));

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
        Assert.Equal([new(1, "New"), new(5, "Sold out")], list.Fields[1].Choices!);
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

    /// <summary>The types of the page are written from the records of C#. Write them again with LOZEMA_WRITE_TYPES=1.</summary>
    [Fact]
    public async Task The_types_for_the_page_are_those_of_the_server()
    {
        var folder = new DirectoryInfo(AppContext.BaseDirectory);
        while (!File.Exists(Path.Combine(folder!.FullName, "pnpm-lock.yaml"))) folder = folder.Parent;
        var file = Path.Combine(folder.FullName, "src/Lozema.React/description/types.ts");
        var wanted = TypesOf(typeof(DescribedData), typeof(DescribedField), typeof(DescribedChoice), typeof(ChartQuestion), typeof(ChartPart));
        if (Environment.GetEnvironmentVariable("LOZEMA_WRITE_TYPES") == "1")
            await File.WriteAllTextAsync(file, wanted, TestContext.Current.CancellationToken);
        Assert.Equal(wanted, await File.ReadAllTextAsync(file, TestContext.Current.CancellationToken));
    }

    private static string TypesOf(params Type[] types)
    {
        var text = new StringBuilder("/* Made from the records in src/Lozema.AspNetCore/descriptions by DataDescriptionTests. Do not change it by hand. */\n");
        var web = new JsonSerializerOptions(JsonSerializerDefaults.Web) { RespectNullableAnnotations = true, NumberHandling = JsonNumberHandling.Strict, TypeInfoResolver = new DefaultJsonTypeInfoResolver() };
        foreach (var type in types)
        {
            text.Append("export interface ").Append(type.Name).Append(" {\n");
            var schema = web.GetJsonSchemaAsNode(type);
            /* A server may leave out what is empty. */
            var always = schema["required"]!.AsArray().Select(one => (string)one!).ToHashSet(StringComparer.Ordinal);
            foreach (var (name, one) in schema["properties"]!.AsObject())
                text.Append("  ").Append(name).Append(always.Contains(name) ? ": " : "?: ").Append(TypeOf(one!, types)).Append(";\n");
            text.Append("}\n");
        }
        return text.ToString();
    }

    private static bool Same(JsonNode node, Type type) => node["properties"] is JsonObject own && own.Select(one => one.Key).SequenceEqual(type.GetProperties().Where(one => one.Name != "EqualityContract").Select(one => JsonNamingPolicy.CamelCase.ConvertName(one.Name)));

    private static string TypeOf(JsonNode node, Type[] types)
    {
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
