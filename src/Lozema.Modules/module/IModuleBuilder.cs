namespace Lozema.Modules;

/// <summary>Draws a page or a part.</summary>
public delegate Task<ModuleView> ModuleViewHandler(ModuleRequest request, IModuleContext context, CancellationToken cancellationToken);

/// <summary>Fills a card.</summary>
public delegate Task<ModuleCard> ModuleCardHandler(ModuleRequest request, IModuleContext context, CancellationToken cancellationToken);

/// <summary>Answers an action. What it returns reaches the browser as JSON.</summary>
public delegate Task<object?> ModuleActionHandler(ModuleRequest request, IModuleContext context, CancellationToken cancellationToken);

/// <summary>Hears an event. When it throws, the application tries again a few times, so it must do no harm when it runs twice.</summary>
public delegate Task ModuleEventListener(ModuleEvent happened, IModuleContext context, CancellationToken cancellationToken);

/// <summary>
/// Reads some records of the module for the person in the context, by their keys. It leaves out what does not exist and what this person may not see, and says
/// nothing about either.
/// </summary>
public delegate Task<IReadOnlyList<ModuleRecord>> ModuleRecordReader(IReadOnlyList<string> ids, IModuleContext context, CancellationToken cancellationToken);

/// <summary>What a module adds to the application. A right is the key of a right in the manifest; null lets everyone in who is signed in.</summary>
public interface IModuleBuilder
{
    /// <summary>A page at <c>/m/&lt;id&gt;/&lt;name&gt;</c>, inside the frame of the application. The first page has an empty name.</summary>
    IModuleBuilder Page(string name, string? right, ModuleViewHandler draw);

    /// <summary>Something that a page asks the server to do. It is a POST request, and only pages of the application can send it.</summary>
    IModuleBuilder Action(string name, string? right, ModuleActionHandler run);

    /// <summary>A part inside a page of the application, at one of the places in <see cref="ModulePlaces"/>.</summary>
    IModuleBuilder Part(string place, string name, string? right, ModuleViewHandler draw);

    /// <summary>
    /// Lets the application show records of the module, such as beside a task that belongs to one. The kind stands in <see cref="ModuleManifest.Records"/>, and
    /// whoever may open its page may ask for it.
    /// </summary>
    IModuleBuilder Records(string kind, ModuleRecordReader read);

    /// <summary>
    /// A card inside a page of the application, at one of the places in <see cref="ModulePlaces"/>. The application draws it from what the module says, so it
    /// needs no markup and no script, and looks like all others. Its name is not that of a part at the same place.
    /// </summary>
    IModuleBuilder Card(string place, string name, string? right, ModuleCardHandler fill);

    /// <summary>
    /// Hears an event, after what happened was saved. The name is that of the core (see <see cref="CoreEvents"/>) or
    /// <c>&lt;id of another module&gt;/&lt;name&gt;</c>. It may end with <c>*</c>.
    /// </summary>
    IModuleBuilder On(string eventName, ModuleEventListener hear);
}

/// <summary>A record as the application shows it: as a link to its page.</summary>
/// <param name="Id">The key that was asked for, with at most <see cref="LongestId"/> letters.</param>
/// <param name="Title">What a person calls it.</param>
/// <param name="Detail">A second, smaller line.</param>
public sealed record ModuleRecord(string Id, string Title, string? Detail = null)
{
    /// <summary>The longest key.</summary>
    public const int LongestId = 60;
}

/// <summary>The places in pages of the application where modules can add a part.</summary>
public static class ModulePlaces
{
    /// <summary>Below the first page, which is the dashboard.</summary>
    public const string Home = "home";
    /// <summary>Below the dashboard.</summary>
    public const string Dashboard = "dashboard";
    /// <summary>Below the page of a product. <c>record</c> in the request is its number.</summary>
    public const string Product = "product";
    /// <summary>Below the page of an order. <c>record</c> in the request is its number.</summary>
    public const string Order = "order";

    /// <summary>All of them.</summary>
    public static IReadOnlyList<string> All { get; } = [Home, Dashboard, Product, Order];
}

/// <summary>The events of the application: one for each change that its audit log records.</summary>
public static class CoreEvents
{
    /// <summary>What all names begin with.</summary>
    public const string Prefix = "core/";
    /// <summary>Any change of an order.</summary>
    public const string Orders = Prefix + "sales.order/*";
    /// <summary>Any change of a product.</summary>
    public const string Products = Prefix + "sales.product/*";
    /// <summary>Any change of a person, without what changed.</summary>
    public const string People = Prefix + "administration.user/*";

    /// <summary>The name for a kind of record and what happened to it, such as <c>core/sales.order/update</c>.</summary>
#pragma warning disable CA1308 // Names of events are written in small letters.
    public static string NameOf(string recordType, string action) => $"{Prefix}{recordType}/{action}".ToLowerInvariant();
#pragma warning restore CA1308
}

/// <summary>What an event of the core says. It names the record and not its values, because not everyone may read those.</summary>
public sealed record CoreRecordEvent(string RecordType, string RecordId, string Action, int? UserId);
