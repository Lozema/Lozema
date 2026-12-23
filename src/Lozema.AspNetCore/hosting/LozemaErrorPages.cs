using System.Text.Encodings.Web;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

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

        response.ContentType = "text/html; charset=utf-8";
        return response.WriteAsync(Page(response.StatusCode, context.TraceIdentifier, context.Request.PathBase));
    }

    private static string Page(int status, string reference, string pathBase)
    {
        var (title, advice) = status switch
        {
            403 => ("ليس لديك إذن لفتح هذه الصفحة", "اطلب الإذن من مدير النظام."),
            404 => ("لم نجد هذه الصفحة", "تأكد من العنوان أو ارجع إلى الصفحة الرئيسية."),
            < 500 => ("تعذر تنفيذ الطلب", "ارجع إلى الصفحة السابقة وحاول مرة أخرى."),
            _ => ("حدث خطأ في الخادم", "حاول مرة أخرى بعد قليل. إذا تكرر الخطأ، أرسل الرقم المرجعي إلى مدير النظام."),
        };
        var root = HtmlEncoder.Default.Encode(pathBase);
        return $"""
            <!DOCTYPE html>
            <html lang="ar" dir="rtl" data-lz-theme="{LozemaThemes.Default}">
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
            <p>الرقم المرجعي: <bdi>{HtmlEncoder.Default.Encode(reference)}</bdi></p>
            <p><a href="{root}/">الصفحة الرئيسية</a></p>
            </main>
            </body>
            </html>
            """;
    }

    [LoggerMessage(1, LogLevel.Error, "Unhandled error, reference {Reference}, path {Path}")]
    private static partial void LogUnhandled(ILogger log, Exception? error, string reference, string? path);
}
