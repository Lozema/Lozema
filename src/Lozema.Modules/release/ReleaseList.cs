using System.Text.Json;

namespace Lozema.Modules;

/// <summary>
/// The releases of one publisher, as a signed file that any web server can deliver. A server takes a list only from a key that it trusts, and
/// never one that is older than the list it has, so nobody on the way can hide a repair by sending an old list again.
/// </summary>
/// <param name="Created">When the list was signed.</param>
public sealed record ReleaseList(DateTimeOffset Created, IReadOnlyList<Release> Releases)
{
    /// <summary>The usual name of the file.</summary>
    public const string FileName = "releases.json";
    /// <summary>The largest list that is read, in bytes.</summary>
    public const int LargestFile = 5_000_000;

    /// <summary>Signs the list.</summary>
    public byte[] ToArray(string privatePem)
    {
        if (Problems() is { Count: > 0 } problems)
            throw new ModulePackageException(problems);
        var content = JsonSerializer.SerializeToUtf8Bytes(this, ModuleJson.Options);
        // The content is a text inside the file, so a signature never depends on how somebody formats JSON.
        return JsonSerializer.SerializeToUtf8Bytes(new Signed(Convert.ToBase64String(content), PublisherKey.Sign(content, privatePem)), ModuleJson.Options);
    }

    /// <summary>Reads a list that the holder of this key signed. Throws <see cref="ModulePackageException"/> for any other.</summary>
    public static ReleaseList Read(ReadOnlySpan<byte> file, string publicPem)
    {
        try
        {
            var signed = file.Length <= LargestFile ? JsonSerializer.Deserialize<Signed>(file, ModuleJson.Strict) : throw new ModulePackageException("The list of releases is too large.");
            var content = Convert.FromBase64String(signed?.Content ?? "");
            if (signed?.Signature is null || !PublisherKey.Verify(content, signed.Signature, publicPem))
                throw new ModulePackageException("The list of releases is not signed with the key of this publisher.");
            // A later version may write more into it, which this one does not need to know.
            var list = JsonSerializer.Deserialize<ReleaseList>(content, ModuleJson.Options) ?? throw new JsonException("The list is empty.");
            return list.Problems() is { Count: > 0 } problems ? throw new ModulePackageException(problems) : list;
        }
        catch (Exception error) when (error is JsonException or FormatException)
        {
            throw new ModulePackageException("This is not a list of releases, or it is damaged.", error);
        }
    }

    /// <summary>The newest version of something that a channel brings and that nobody withdrew. Null when there is none.</summary>
    public Release? Newest(string id, ReleaseChannel channel) => Releases.Where(one => one.Id == id && one.IsFor(channel) && one.Withdrawn is null).MaxBy(one => one.Version);

    private List<string> Problems()
    {
        var problems = (Releases ?? []).SelectMany(one => one.Problems()).ToList();
        problems.AddRange((Releases ?? []).GroupBy(one => (one.Id, one.Version)).Where(same => same.Count() > 1).Select(same => $"{same.Key.Id} {same.Key.Version} stands in the list twice."));
        if (Releases is null)
            problems.Add("The list has no releases.");
        return problems;
    }

    private sealed record Signed(string Content, ModuleSignature Signature);
}
