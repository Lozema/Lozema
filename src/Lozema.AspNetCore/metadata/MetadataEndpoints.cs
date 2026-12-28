using System.Text.Encodings.Web;
using System.Text.Json;
using System.Text.Json.Serialization;
using System.Text.Unicode;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.DependencyInjection;

namespace Lozema.AspNetCore.Metadata;

/// <summary>The address where pages ask what a form or a list has.</summary>
public static class MetadataEndpoints
{
    /// <summary>The name of the group, for a document of OpenAPI with these addresses alone.</summary>
    public const string GroupName = "lozema-metadata-v1";

    /// <summary>How the contract is written. What has no value is left out.</summary>
    public static JsonSerializerOptions Json { get; } = new(JsonSerializerDefaults.Web) { DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull, Encoder = JavaScriptEncoder.Create(UnicodeRanges.All) };

    /// <summary>For a page that needs the definition before it draws anything: written into the page, it costs no request of its own. It has the form of the answers here.</summary>
    public static JsonElement? ForPage(this DescribedData? data) => data is null ? null : JsonSerializer.SerializeToElement(data, Json);

    /// <summary>Registers the engine. An adapter is registered apart, such as with <c>AddFrameworkMetadata</c> of Lozema.Bridge.</summary>
    public static IServiceCollection AddLozemaMetadata(this IServiceCollection services) => services.AddSingleton<MetadataEngine>();

    /// <summary>
    /// Maps the addresses, for people who are signed in: <c>/v1</c> has all that a person may open, <c>/v1/forms/{key}</c> and <c>/v1/lists/{key}</c> one of them. The
    /// version is part of the address, so an application can serve an older one beside a newer one.
    /// </summary>
    /// <returns>The group, to add what every address of the application needs.</returns>
    public static RouteGroupBuilder MapLozemaMetadata(this IEndpointRouteBuilder endpoints, string prefix = "/api/metadata")
    {
        var group = endpoints.MapGroup($"{prefix}/v{MetadataEngine.Version}").RequireAuthorization().WithGroupName(GroupName).WithTags("Metadata");
        group.MapGet("/", (MetadataEngine engine, HttpContext context) => Answer(context, engine.Names()))
            .WithName("GetMetadataNames").WithSummary("All forms and lists that the reader may open").Produces<DescribedNames>().Produces(StatusCodes.Status401Unauthorized);
        group.MapGet("/forms/{key}", (string key, MetadataEngine engine, HttpContext context) => Answer(context, engine.Form(key)))
            .WithName("GetForm").WithSummary("The fields of a form, with names, rules and rights for the reader").Produces<DescribedData>().Produces(StatusCodes.Status401Unauthorized).Produces(StatusCodes.Status404NotFound);
        group.MapGet("/lists/{key}", (string key, MetadataEngine engine, HttpContext context) => Answer(context, engine.List(key)))
            .WithName("GetList").WithSummary("The columns of a list, with names, filters and measures for the reader").Produces<DescribedData>().Produces(StatusCodes.Status401Unauthorized).Produces(StatusCodes.Status404NotFound);
        return group;
    }

    /// <summary>It is for one person with the rights of this moment, so nothing on the way may keep it.</summary>
    private static IResult Answer<T>(HttpContext context, T? value)
    {
        context.Response.Headers.CacheControl = "no-store";
        return value is null ? Results.NotFound() : Results.Json(value, Json);
    }
}
