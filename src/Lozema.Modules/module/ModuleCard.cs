using System.Text.Json.Serialization;

namespace Lozema.Modules;

/// <summary>
/// A card that the application draws, so the module brings neither markup nor a script. It holds words, numbers and addresses only. The page checks
/// it again: a card that does not fit says so itself, and the others stay. An address may be one of the web, email or phone; of a module that nobody
/// trusts only its own pages become links.
/// </summary>
/// <param name="Title">The heading.</param>
[JsonPolymorphic(TypeDiscriminatorPropertyName = "kind")]
[JsonDerivedType(typeof(FigureCard), "figure"), JsonDerivedType(typeof(ListCard), "list"), JsonDerivedType(typeof(TableCard), "table")]
[JsonDerivedType(typeof(ChartCard), "chart"), JsonDerivedType(typeof(CalendarCard), "calendar"), JsonDerivedType(typeof(TimelineCard), "timeline")]
public abstract record ModuleCard(string Title)
{
    /// <summary>Of the description. A page that is older than it asks to be loaded again.</summary>
    public int Version { get; } = 1;
    /// <summary>Where the title leads, such as <c>context.PageAddress()</c>.</summary>
    public string? Href { get; init; }
}

/// <summary>What the color of a mark says.</summary>
public enum CardTone
{
    /// <summary>Gray.</summary>
    Neutral,
    /// <summary>For something to know.</summary>
    Info,
    /// <summary>All is well.</summary>
    Success,
    /// <summary>Somebody should look.</summary>
    Warning,
    /// <summary>Something is wrong.</summary>
    Danger,
}

/// <summary>Which direction of a figure is good.</summary>
public enum CardDirection
{
    /// <summary>More is better, such as sales.</summary>
    Up,
    /// <summary>Less is better, such as costs.</summary>
    Down,
}

/// <summary>One key figure.</summary>
/// <param name="Title">What it is.</param>
/// <param name="Value">The number.</param>
public sealed record FigureCard(string Title, decimal Value) : ModuleCard(Title)
{
    /// <summary>Three letters, such as <c>SAR</c>, for an amount of money.</summary>
    public string? Currency { get; init; }
    /// <summary>Digits after the point.</summary>
    public int? Decimals { get; init; }
    /// <summary>The share of change: 0.12 is 12% more.</summary>
    public decimal? Change { get; init; }
    /// <summary>Which direction is good. Without it, more is.</summary>
    public CardDirection? Better { get; init; }
    /// <summary>What it is compared with, such as "than last week".</summary>
    public string? Note { get; init; }
    /// <summary>The values before, the oldest first, as a small line. Null is a missing value.</summary>
    public IReadOnlyList<decimal?>? Trend { get; init; }
}

/// <summary>A short list of at most 50 lines.</summary>
/// <param name="Title">The heading.</param>
/// <param name="Items">In their order.</param>
public sealed record ListCard(string Title, IReadOnlyList<CardItem> Items) : ModuleCard(Title);

/// <summary>A line of a list.</summary>
/// <param name="Title">The name of the record.</param>
public sealed record CardItem(string Title)
{
    /// <summary>Below the name.</summary>
    public string? Text { get; init; }
    /// <summary>Where it leads.</summary>
    public string? Href { get; init; }
    /// <summary>At the end, such as an amount or a state.</summary>
    public string? Value { get; init; }
    /// <summary>Shows the value as a mark in this color.</summary>
    public CardTone? Tone { get; init; }
}

/// <summary>A small table of at most 12 columns and 100 rows.</summary>
/// <param name="Title">The heading.</param>
/// <param name="Columns">The first one names the row.</param>
/// <param name="Rows">In their order.</param>
public sealed record TableCard(string Title, IReadOnlyList<CardColumn> Columns, IReadOnlyList<CardRow> Rows) : ModuleCard(Title);

/// <summary>What stands in a column.</summary>
public enum CardColumnKind
{
    /// <summary>A text.</summary>
    Text,
    /// <summary>A number or an amount.</summary>
    Number,
    /// <summary>True or false, written as yes or no.</summary>
    YesNo,
    /// <summary>A day: <see cref="DateOnly"/>.</summary>
    Date,
    /// <summary>A moment with its zone: <see cref="DateTimeOffset"/>.</summary>
    Moment,
}

/// <summary>A column of a table.</summary>
/// <param name="Title">The heading.</param>
/// <param name="Kind">Without it, a text.</param>
public sealed record CardColumn(string Title, CardColumnKind? Kind = null)
{
    /// <summary>Three letters, such as <c>SAR</c>, for amounts of money.</summary>
    public string? Currency { get; init; }
    /// <summary>Digits after the point.</summary>
    public int? Decimals { get; init; }
}

/// <summary>A row of a table.</summary>
/// <param name="Cells">One for each column: a text, number, true or false, day, moment, or null.</param>
public sealed record CardRow(params IReadOnlyList<object?> Cells)
{
    /// <summary>Where the first cell leads.</summary>
    public string? Href { get; init; }
}

/// <summary>How a chart looks.</summary>
public enum CardChartLook
{
    /// <summary>Beside each other, for few categories.</summary>
    Columns,
    /// <summary>Under each other, for long names.</summary>
    Bars,
    /// <summary>For what follows each other in time.</summary>
    Line,
}

/// <summary>A chart. The page has a table of its numbers for those who cannot see it.</summary>
/// <param name="Title">The heading.</param>
/// <param name="Look">How it looks.</param>
/// <param name="Summary">What a person would say about the picture in one sentence. It is read out.</param>
/// <param name="Axis">What the categories are, such as "Month".</param>
/// <param name="Categories">Names, or days as <c>2026-12-22</c>. None stands there twice.</param>
/// <param name="Series">At most five.</param>
public sealed record ChartCard(string Title, CardChartLook Look, string Summary, string Axis, IReadOnlyList<string> Categories, IReadOnlyList<CardSeries> Series) : ModuleCard(Title)
{
    /// <summary>Three letters, such as <c>SAR</c>, for amounts of money.</summary>
    public string? Currency { get; init; }
    /// <summary>Digits after the point.</summary>
    public int? Decimals { get; init; }
}

/// <summary>The values of a chart in one color.</summary>
/// <param name="Name">What they are.</param>
/// <param name="Values">One for each category. Null is a missing value; it is not zero.</param>
public sealed record CardSeries(string Name, IReadOnlyList<decimal?> Values);

/// <summary>A month with the events of its days.</summary>
/// <param name="Title">The heading.</param>
/// <param name="Events">At most 500. People can look at other months too, so give those around this one.</param>
public sealed record CalendarCard(string Title, IReadOnlyList<CardEvent> Events) : ModuleCard(Title)
{
    /// <summary>The day that is chosen at first. Without it, today.</summary>
    public DateOnly? Day { get; init; }
}

/// <summary>An event. Use <see cref="On"/> for whole days and <see cref="At"/> for moments.</summary>
/// <param name="Title">What happens.</param>
/// <param name="Start">A day or a moment with its zone.</param>
/// <param name="End">The last day, or the moment at which it ends.</param>
public sealed record CardEvent(string Title, string Start, string? End = null)
{
    /// <summary>Its color.</summary>
    public CardTone? Tone { get; init; }
    /// <summary>Where it leads.</summary>
    public string? Href { get; init; }

    /// <summary>One or more whole days.</summary>
    public static CardEvent On(string title, DateOnly day, DateOnly? last = null) => new(title, Day(day), last is { } end ? Day(end) : null);

    /// <summary>At a moment.</summary>
    public static CardEvent At(string title, DateTimeOffset start, DateTimeOffset? end = null) => new(title, Moment(start), end is { } last ? Moment(last) : null);

    private static string Day(DateOnly day) => day.ToString("yyyy-MM-dd", System.Globalization.CultureInfo.InvariantCulture);
    private static string Moment(DateTimeOffset time) => time.UtcDateTime.ToString("yyyy-MM-ddTHH:mm:ssZ", System.Globalization.CultureInfo.InvariantCulture);
}

/// <summary>What happened, the newest first. At most 50.</summary>
/// <param name="Title">The heading.</param>
/// <param name="Entries">In their order.</param>
public sealed record TimelineCard(string Title, IReadOnlyList<CardEntry> Entries) : ModuleCard(Title);

/// <summary>Something that happened.</summary>
/// <param name="Time">When.</param>
/// <param name="Text">The whole sentence, translated as one.</param>
public sealed record CardEntry(DateTimeOffset Time, string Text)
{
    /// <summary>Who did it, for the picture beside it.</summary>
    public string? Actor { get; init; }
    /// <summary>Below the sentence.</summary>
    public string? Detail { get; init; }
}
