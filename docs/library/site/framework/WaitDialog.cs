using System.Collections.Concurrent;

namespace Shop;

/// <summary>Long steps that the page can stop. `onCancel` calls an endpoint that calls Stop, and waits for the answer.</summary>
public sealed class LongSteps
{
    private readonly ConcurrentDictionary<Guid, CancellationTokenSource> _running = new();

    public async Task RunAsync(Guid id, int files, Func<int, CancellationToken, Task> import, IProgress<int> done)
    {
        ArgumentNullException.ThrowIfNull(import);
        ArgumentNullException.ThrowIfNull(done);
        using var stop = new CancellationTokenSource();
        if (!_running.TryAdd(id, stop)) throw new InvalidOperationException("The step runs already.");
        try
        {
            for (var file = 0; file < files; file++)
            {
                /* Between two files: a file that has begun is finished, so nothing is saved by half. */
                stop.Token.ThrowIfCancellationRequested();
                await import(file, stop.Token).ConfigureAwait(false);
                done.Report(file + 1);
            }
        }
        finally
        {
            _running.TryRemove(id, out _);
        }
    }

    /// <summary>False when the step has ended already.</summary>
    public bool Stop(Guid id)
    {
        if (!_running.TryGetValue(id, out var stop)) return false;
        stop.Cancel();
        return true;
    }
}
