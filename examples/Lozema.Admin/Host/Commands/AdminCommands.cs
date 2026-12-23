using System.Globalization;
using Lozema.Admin.Host.Database;
using Lozema.Admin.Host.Identity;

namespace Lozema.Admin.Host.Commands;

/// <summary>What the application does from the command line instead of starting the server.</summary>
public static class AdminCommands
{
    private const string AcceptLoss = "--accept-data-loss";

    /// <summary>Runs the command in the arguments and returns its exit code, or null when the server should start.</summary>
    public static async Task<int?> RunAsync(WebApplication app, string[] args)
    {
        ArgumentNullException.ThrowIfNull(app);
        ArgumentNullException.ThrowIfNull(args);
        if (args.Length == 0 || args[0].StartsWith('-'))
            return null;

        RowFieldsProvider.SetDefaultFrom(app.Services);
        var migrator = app.Services.GetRequiredService<DatabaseMigrator>();
        switch (args)
        {
            case ["migrate"]:
                migrator.Up();
                return 0;
            case ["migrate-down", var text, AcceptLoss] when long.TryParse(text, CultureInfo.InvariantCulture, out var version):
                migrator.Down(version);
                return 0;
            case ["create-admin", var username]:
                return await CreateAdminAsync(app, username);
            case ["demo-data"]:
                return await AddDemoDataAsync(app);
            default:
                await Console.Error.WriteLineAsync($"""
                    Commands:
                      migrate                                 bring the database up to date
                      migrate-down <version> {AcceptLoss}   go back to a version; 0 removes every table
                      create-admin <username>                 create the first administrator
                      demo-data                               add invented people and roles to a test database
                    """);
                return 2;
        }
    }

    private static async Task<int> CreateAdminAsync(WebApplication app, string username)
    {
        var given = app.Configuration["AdminPassword"];
        try
        {
            var password = app.Services.GetRequiredService<FirstAdministrator>().Create(username, given);
            await Console.Out.WriteLineAsync(given is null
                ? $"Administrator {username} created. Password, shown only this once: {password}"
                : $"Administrator {username} created with the given password.");
            return 0;
        }
        catch (ValidationError error)
        {
            await Console.Error.WriteLineAsync(error.Message);
            return 1;
        }
    }

    private static async Task<int> AddDemoDataAsync(WebApplication app)
    {
        var given = app.Configuration["DemoPassword"];
        try
        {
            var password = app.Services.GetRequiredService<DemoData>().Add(given);
            var names = string.Join(", ", DemoData.Accounts.Select(account => account.Username));
            await Console.Out.WriteLineAsync($"{DemoData.PeopleCount} invented people added. To sign in: {names}. " +
                (given is null ? $"Password, shown only this once: {password}" : "They have the given password."));
            return 0;
        }
        catch (ValidationError error)
        {
            await Console.Error.WriteLineAsync(error.Message);
            return 1;
        }
    }
}
