using System.Collections;

namespace Lozema.Modules.Worker;

/// <summary>
/// The first of two starts. It takes the rights away that only hold for what a thread starts afterwards, and then becomes the worker.
/// </summary>
internal static class Launcher
{
    /// <summary>What .NET and the C library read. No folder of the application, no home folder, and of <c>/proc</c> only this process and three facts.</summary>
    private static readonly string[] OfTheSystem =
    [
        "/lib", "/lib64", "/usr/lib", "/usr/lib64", "/etc/ld.so.cache", "/usr/share/zoneinfo", "/etc/localtime", "/dev/null", "/dev/urandom",
        "/proc/self", "/proc/meminfo", "/proc/stat", "/proc/cpuinfo", "/sys/devices/system/cpu", "/sys/devices/system/node", "/sys/kernel/mm/transparent_hugepage",
    ];

    /// <param name="dotnet">The program that runs .NET.</param>
    /// <param name="worker">This assembly.</param>
    /// <param name="memoryMegabytes">The most that the process may hold.</param>
    public static void Start(string dotnet, string worker, int memoryMegabytes)
    {
        Kernel.Must(Kernel.SetLimit(4, new(0)), "the limit for core files");
        Kernel.Must(Kernel.SetLimit(1, new(0)), "the limit for writing files");
        Kernel.Must(Kernel.SetLimit(7, new(128)), "the limit for open files");
        // Everything that can be written to counts, also the stacks of threads. .NET needs a part beside its heap.
        Kernel.Must(Kernel.SetLimit(2, new((ulong)(memoryMegabytes + OwnMegabytes) << 20)), "the limit for memory");
        // The application and the database come first when the processor is busy. This is worth nothing more than that, so no matter if it fails.
        _ = Kernel.Call(System.Runtime.InteropServices.RuntimeInformation.ProcessArchitecture == System.Runtime.InteropServices.Architecture.Arm64 ? 140 : 141, 0, 0, 10);
        // Whatever the application has open stays with the application.
        Kernel.Must(Kernel.Call(436, 3, int.MaxValue, 4), "closing open files");
        FileFence.Close([.. OfTheSystem, Path.GetDirectoryName(dotnet)!, Path.GetDirectoryName(worker)!]);
        var environment = Environment.GetEnvironmentVariables().Cast<DictionaryEntry>().Select(one => $"{one.Key}={one.Value}").Append(null).ToArray();
        _ = Kernel.Execute(dotnet, [dotnet, "exec", worker, "run", null], environment);
        Kernel.Must(-1, "the start of the worker");
    }

    /// <summary>What .NET uses for itself.</summary>
    public const int OwnMegabytes = 192;
}
