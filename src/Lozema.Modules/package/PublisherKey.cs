using System.Security.Cryptography;

namespace Lozema.Modules;

/// <summary>Signs packages, and other files that an application takes only from somebody it knows, with ECDSA on the curve P-256.</summary>
public static class PublisherKey
{
    /// <summary>The only way of signing so far, as it is written into a signature.</summary>
    public const string Algorithm = "ecdsa-p256-sha256";

    /// <summary>A new pair of keys as PEM texts. Whoever has the private one can publish in the name of this publisher.</summary>
    public static (string Private, string Public) Create()
    {
        using var key = ECDsa.Create(ECCurve.NamedCurves.nistP256);
        return (key.ExportPkcs8PrivateKeyPem(), key.ExportSubjectPublicKeyInfoPem());
    }

    /// <summary>The public part of a private key.</summary>
    public static string PublicOf(string privatePem)
    {
        using var key = Load(privatePem);
        return key.ExportSubjectPublicKeyInfoPem();
    }

    /// <summary>A short name for a key, from the key itself. Takes a private or a public PEM text.</summary>
    public static string IdOf(string pem)
    {
        using var key = Load(pem);
        return Convert.ToHexStringLower(SHA256.HashData(key.ExportSubjectPublicKeyInfo()))[..16];
    }

    /// <summary>Signs with the private key.</summary>
    public static ModuleSignature Sign(ReadOnlySpan<byte> content, string privatePem)
    {
        using var key = Load(privatePem);
        return new(IdOf(privatePem), Algorithm, Convert.ToBase64String(key.SignData(content, HashAlgorithmName.SHA256)));
    }

    /// <summary>Whether this key made the signature for exactly this content.</summary>
    public static bool Verify(ReadOnlySpan<byte> content, ModuleSignature signature, string publicPem)
    {
        ArgumentNullException.ThrowIfNull(signature);
        if (signature.Algorithm != Algorithm)
            return false;
        var value = new byte[signature.Value.Length];
        if (!Convert.TryFromBase64String(signature.Value, value, out var length))
            return false;
        using var key = Load(publicPem);
        return key.VerifyData(content, value.AsSpan(0, length), HashAlgorithmName.SHA256);
    }

    private static ECDsa Load(string pem)
    {
        var key = ECDsa.Create();
        try
        {
            key.ImportFromPem(pem);
            return key.KeySize == 256 ? key : throw new ArgumentException("The key is not on the curve P-256.", nameof(pem));
        }
        catch
        {
            key.Dispose();
            throw;
        }
    }
}

/// <summary>Who signed, how, and the signature in base64.</summary>
public sealed record ModuleSignature(string KeyId, string Algorithm, string Value);
