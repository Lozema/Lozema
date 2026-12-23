using System.Globalization;
using Lozema.Modules.Worker;

// Started by Lozema.Modules.Hosting only. The first start takes rights away and starts the second one in its place.
switch (args)
{
    case ["fence", var dotnet, var megabytes]:
        Launcher.Start(dotnet, typeof(Launcher).Assembly.Location, int.Parse(megabytes, CultureInfo.InvariantCulture));
        return 1;
    case ["run"]:
        return ModuleProcess.Run();
    default:
        return 2;
}
