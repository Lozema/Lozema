using System.Globalization;
using System.Text.Json;
using Lozema.Admin.Settings;
using Lozema.Modules;
using Lozema.Modules.Hosting;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.StaticFiles;

namespace Lozema.Admin.AddOns;

/// <param name="Problem">Shown in place of the page.</param>
public sealed record ModulePageModel(ModuleManifest Module, ModuleReply? Reply, string? Problem);

/// <param name="Module">Null for a part that could not be drawn.</param>
public sealed record ModulePart(ModuleManifest Module, ModuleReply? Reply);

/// <summary>Everything that modules show and answer, below <c>/m/&lt;id&gt;</c>.</summary>
[Authorize]
public sealed class ModulePagesController(ModuleRuntime modules, IPermissionService permissions, ITextLocalizer texts) : Controller
{
    private const string Folder = "~/Modules/AddOns/";
    private const int LargestRequest = 1_000_000;
    private const int LongestQuery = 2000;
    private static readonly FileExtensionContentTypeProvider Types = new(new Dictionary<string, string>
    {
        [".js"] = "text/javascript; charset=utf-8",
        [".css"] = "text/css; charset=utf-8",
        [".json"] = "application/json; charset=utf-8",
        [".svg"] = "image/svg+xml",
        [".png"] = "image/png",
        [".jpg"] = "image/jpeg",
        [".webp"] = "image/webp",
        [".woff2"] = "font/woff2",
    });

    [HttpGet("~/m/{module}/{page?}"), ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
    public async Task<IActionResult> Page(string module, string? page, CancellationToken cancellationToken)
    {
        if (!modules.Current.Running.TryGetValue(module, out var running))
            return NotFound();
        try
        {
            var reply = await modules.RunAsync(module, Call(running.Manifest, ModuleCallKind.Page, page ?? "", Asked()), cancellationToken);
            return reply is null ? NotFound() : View(Folder + "ModulePage.cshtml", new ModulePageModel(running.Manifest, reply, null));
        }
        catch (ModuleAccessException)
        {
            return Forbid();
        }
        catch (Exception error) when (error is ModuleProblem or ModuleFailedException)
        {
            Response.StatusCode = error is ModuleProblem ? StatusCodes.Status400BadRequest : StatusCodes.Status502BadGateway;
            return View(Folder + "ModulePage.cshtml", new ModulePageModel(running.Manifest, null, ShownOf(error)));
        }
    }

    /// <summary>The filter for all requests of this kind has checked the token before.</summary>
    [HttpPost("~/m/{module}/{name}"), RequestSizeLimit(LargestRequest)]
    public async Task<IActionResult> Run(string module, string name, [FromBody] JsonElement body, CancellationToken cancellationToken)
    {
        if (!modules.Current.Running.TryGetValue(module, out var running))
            return NotFound();
        try
        {
            var reply = await modules.RunAsync(module, Call(running.Manifest, ModuleCallKind.Action, name, ModuleRequest.Empty with { Body = body }), cancellationToken);
            return reply is null ? NotFound() : new JsonResult(new { data = reply.Data }, ModuleJson.Options);
        }
        catch (ModuleAccessException)
        {
            return Answer(StatusCodes.Status403Forbidden, AddOnTexts.NotAllowed.ToString(texts), null);
        }
        catch (Exception error) when (error is ModuleProblem or ModuleFailedException)
        {
            return Answer(error is ModuleProblem ? StatusCodes.Status400BadRequest : StatusCodes.Status502BadGateway, ShownOf(error), (error as ModuleProblem)?.Field);
        }

        static JsonResult Answer(int status, string problem, string? field) => new(new { problem, field }, ModuleJson.Options) { StatusCode = status };
    }

    /// <summary>The parts of all modules at one place of a page, after the page itself was shown. A part that fails says so and leaves the others alone.</summary>
    [HttpGet("~/m/parts/{place}"), ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
    public async Task<IActionResult> Parts(string place, CancellationToken cancellationToken)
    {
        var asked = Asked();
        var drawn = await Task.WhenAll(ModuleParts.At(modules, permissions, place).Select(async part =>
        {
            try
            {
                return new ModulePart(part.Module, await modules.RunAsync(part.Module.Id, Call(part.Module, ModuleCallKind.Part, part.Name, asked), cancellationToken));
            }
            catch (Exception error) when (error is ModuleProblem or ModuleFailedException or ModuleAccessException)
            {
                return new ModulePart(part.Module, null);
            }
        }));
        return PartialView(Folder + "ModuleParts.cshtml", drawn);
    }

    /// <summary>
    /// Scripts, styles and pictures of a module. They hold nothing secret, and the version in the address lets the browser keep them.
    /// </summary>
    [HttpGet("~/m/{module}/files/{version}/{**path}"), AllowAnonymous]
    public IActionResult Asset(string module, string version, string path)
    {
        if (!modules.Current.Running.TryGetValue(module, out var running) || running.Manifest.Version.ToString() != version
            || !running.Package.Files.TryGetValue("web/" + path, out var content) || !Types.TryGetContentType(path, out var type))
            return NotFound();
        Response.Headers.CacheControl = "public, max-age=31536000, immutable";
        return File(content, type);
    }

    private ModuleCall Call(ModuleManifest module, ModuleCallKind kind, string name, ModuleRequest request) => new(kind, name,
        new(int.Parse(User.GetIdentifier()!, CultureInfo.InvariantCulture), User.Identity!.Name!, CultureInfo.CurrentUICulture.TwoLetterISOLanguageName, ModulePermissionKeys.Of(module, permissions)),
        CompanyRow.FirstId, request);

    private ModuleRequest Asked() => Request.QueryString.Value is { Length: > LongestQuery }
        ? throw new BadHttpRequestException("The address is too long.", StatusCodes.Status414UriTooLong)
        : ModuleRequest.Empty with { Query = Request.Query.ToDictionary(one => one.Key, one => one.Value.ToString()) };

    private string ShownOf(Exception error) => error is ModuleProblem ? error.Message : AddOnTexts.Failed.ToString(texts);
}

public static class ModuleParts
{
    /// <summary>The parts at a place that this person may see. The right is checked again when one is drawn.</summary>
    public static IEnumerable<(ModuleManifest Module, string Name)> At(ModuleRuntime modules, IPermissionService permissions, string place)
    {
        ArgumentNullException.ThrowIfNull(modules);
        return modules.Current.Running.Values.OrderBy(module => module.Manifest.Id, StringComparer.Ordinal).SelectMany(module => module.Runner.Registration.Parts
            .Where(part => part.Name.StartsWith(place + "/", StringComparison.Ordinal) && (part.Right is null || ModulePermissionKeys.Of(module.Manifest, permissions).Contains(part.Right)))
            .Select(part => (module.Manifest, part.Name)));
    }
}
