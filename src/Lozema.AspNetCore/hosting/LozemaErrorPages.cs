using System.Text.Encodings.Web;
using Lozema.AspNetCore.Culture;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Localization;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace Lozema.AspNetCore.Hosting;

/// <summary>
/// Error pages that tell the reader what to do and give a reference number. The details go to the log only.
/// They use no view, so they also work when drawing a page is what failed.
/// </summary>
public static partial class LozemaErrorPages
{
    public static IApplicationBuilder UseLozemaErrorPages(this IApplicationBuilder app)
    {
        app.UseExceptionHandler(new ExceptionHandlerOptions
        {
            // Logged once, here, together with the reference the reader sees.
            SuppressDiagnosticsCallback = _ => true,
            ExceptionHandler = async context =>
            {
                var error = context.Features.Get<IExceptionHandlerFeature>();
                var log = context.RequestServices.GetRequiredService<ILoggerFactory>().CreateLogger(typeof(LozemaErrorPages));
                LogUnhandled(log, error?.Error, context.TraceIdentifier, error?.Path);
                await WriteAsync(context);
            },
        });
        return app.UseStatusCodePages(context => WriteAsync(context.HttpContext));
    }

    private static Task WriteAsync(HttpContext context)
    {
        var response = context.Response;
        if (!context.Request.Headers.Accept.ToString().Contains("text/html", StringComparison.OrdinalIgnoreCase))
            return response.WriteAsJsonAsync(new { error = new { code = $"HTTP{response.StatusCode}", reference = context.TraceIdentifier } });

        // The culture of the thread is already gone here. An error that came before the language was chosen has only the cookie.
        var language = context.Features.Get<IRequestCultureFeature>()?.RequestCulture.UICulture.Name
            ?? LozemaCultures.Known(context.Request.Cookies[LozemaLanguage.CookieName])
            ?? LozemaCultures.Default;
        response.ContentType = "text/html; charset=utf-8";
        return response.WriteAsync(Page(response.StatusCode, context.TraceIdentifier, context.Request.PathBase, DefaultTheme(context), language == LozemaCultures.English));
    }

    private static string DefaultTheme(HttpContext context) =>
        context.RequestServices.GetRequiredService<IOptions<LozemaThemeSettings>>().Value.DefaultTheme;

    private static (string Title, string Advice) Text(int status, bool english) => (status, english) switch
    {
        (403, false) => ("ليس لديك إذن لفتح هذه الصفحة", "اطلب الإذن من مدير النظام."),
        (403, true) => ("You do not have permission to open this page", "Ask an administrator for permission."),
        (404, false) => ("لم نجد هذه الصفحة", "تأكد من العنوان أو ارجع إلى الصفحة الرئيسية."),
        (404, true) => ("We could not find this page", "Check the address or go back to the home page."),
        (429, false) => ("محاولات كثيرة في وقت قصير", "انتظر دقيقة ثم حاول مرة أخرى."),
        (429, true) => ("Too many tries in a short time", "Wait a minute and try again."),
        ( < 500, false) => ("تعذر تنفيذ الطلب", "ارجع إلى الصفحة السابقة وحاول مرة أخرى."),
        ( < 500, true) => ("The request could not be completed", "Go back to the previous page and try again."),
        (_, false) => ("حدث خطأ في الخادم", "حاول مرة أخرى بعد قليل. إذا تكرر الخطأ، أرسل الرقم المرجعي إلى مدير النظام."),
        (_, true) => ("Something went wrong on the server", "Try again in a moment. If it happens again, send the reference number to an administrator."),
    };

    private static string Page(int status, string reference, string pathBase, string theme, bool english)
    {
        var (title, advice) = Text(status, english);
        var root = HtmlEncoder.Default.Encode(pathBase);
        return $"""
            <!DOCTYPE html>
            <html lang="{(english ? "en" : "ar")}" dir="{(english ? "ltr" : "rtl")}" data-lz-theme="{HtmlEncoder.Default.Encode(theme)}">
            <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1">
            <title>{title}</title>
            <link rel="stylesheet" href="{root}/_content/Lozema/lozema-core.css">
            </head>
            <body>
            <main>
            <h1>{title}</h1>
            <p>{advice}</p>
            <p>{(english ? "Reference number" : "الرقم المرجعي")}: <bdi>{HtmlEncoder.Default.Encode(reference)}</bdi></p>
            <p><a href="{root}/">{(english ? "Home page" : "الصفحة الرئيسية")}</a></p>
            </main>
            </body>
            </html>
            """;
    }

    [LoggerMessage(1, LogLevel.Error, "Unhandled error, reference {Reference}, path {Path}")]
    private static partial void LogUnhandled(ILogger log, Exception? error, string reference, string? path);
}
