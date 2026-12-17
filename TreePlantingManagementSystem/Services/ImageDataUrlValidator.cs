namespace TreePlantingManagementSystem.Services;

internal static class ImageDataUrlValidator
{
    private const int MaximumImageBytes = 5 * 1024 * 1024;
    private const int MaximumDataUrlLength = 7_000_000;
    private static readonly byte[] PngSignature = [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A];

    public static string? Validate(string? dataUrl, string parameterName)
    {
        if (dataUrl is null || dataUrl.Length == 0)
        {
            return null;
        }
        if (string.IsNullOrWhiteSpace(dataUrl) || dataUrl.Length > MaximumDataUrlLength)
        {
            throw new ArgumentException("Choose an image no larger than 5 MB.", parameterName);
        }

        var separator = dataUrl.IndexOf(',');
        var mimeType = separator < 0 ? null : dataUrl[..separator] switch
        {
            "data:image/jpeg;base64" => "image/jpeg",
            "data:image/png;base64" => "image/png",
            "data:image/webp;base64" => "image/webp",
            "data:image/gif;base64" => "image/gif",
            _ => null
        };
        if (separator < 0 || mimeType is null)
        {
            throw new ArgumentException("Choose a JPEG, PNG, WebP, or GIF image.", parameterName);
        }

        var payload = dataUrl[(separator + 1)..];
        if (payload.Any(char.IsWhiteSpace))
        {
            throw new ArgumentException("The selected image data is invalid.", parameterName);
        }

        byte[] imageBytes;
        try
        {
            imageBytes = Convert.FromBase64String(payload);
        }
        catch (FormatException exception)
        {
            throw new ArgumentException("The selected image data is invalid.", parameterName, exception);
        }

        if (imageBytes.Length == 0 || imageBytes.Length > MaximumImageBytes || !MatchesSignature(mimeType, imageBytes))
        {
            throw new ArgumentException("Choose a valid JPEG, PNG, WebP, or GIF image no larger than 5 MB.", parameterName);
        }

        return dataUrl;
    }

    private static bool MatchesSignature(string mimeType, byte[] bytes) =>
        mimeType switch
        {
            "image/jpeg" => bytes.Length >= 3 && bytes[0] == 0xFF && bytes[1] == 0xD8 && bytes[2] == 0xFF,
            "image/png" => bytes.Length >= 8 &&
                bytes.AsSpan(0, 8).SequenceEqual(PngSignature),
            "image/webp" => bytes.Length >= 12 &&
                bytes.AsSpan(0, 4).SequenceEqual("RIFF"u8) &&
                bytes.AsSpan(8, 4).SequenceEqual("WEBP"u8),
            "image/gif" => bytes.Length >= 6 &&
                (bytes.AsSpan(0, 6).SequenceEqual("GIF87a"u8) || bytes.AsSpan(0, 6).SequenceEqual("GIF89a"u8)),
            _ => false
        };
}
