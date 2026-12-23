using SkiaSharp;

namespace Valanghe.Infrastructure.Tests.Sources.Mapterhorn;

/// <summary>
/// Genera immagini Terrarium (quota = R·256 + G + B/256 − 32768) in WebP senza perdita, come le tile Mapterhorn.
/// </summary>
internal static class TerrariumImages
{
    private const double TerrariumOffsetMeters = 32_768;
    private const int ChannelLevels = 256;

    public static byte[] EncodeWebp(double[,] elevationsByRowAndColumn)
    {
        var height = elevationsByRowAndColumn.GetLength(0);
        var width = elevationsByRowAndColumn.GetLength(1);
        using var bitmap = new SKBitmap(new SKImageInfo(width, height, SKColorType.Rgba8888, SKAlphaType.Opaque));
        for (var row = 0; row < height; row++)
        {
            for (var column = 0; column < width; column++)
            {
                bitmap.SetPixel(column, row, ToTerrariumColor(elevationsByRowAndColumn[row, column]));
            }
        }

        using var pixmap = bitmap.PeekPixels();
        using var webp = pixmap.Encode(new SKWebpEncoderOptions(SKWebpEncoderCompression.Lossless, quality: 100))
            ?? throw new InvalidOperationException("SkiaSharp non ha codificato l'immagine in WebP.");
        return webp.ToArray();
    }

    public static byte[] Uniform(double elevation, int size)
    {
        var elevations = new double[size, size];
        for (var row = 0; row < size; row++)
        {
            for (var column = 0; column < size; column++)
            {
                elevations[row, column] = elevation;
            }
        }

        return EncodeWebp(elevations);
    }

    private static SKColor ToTerrariumColor(double elevation)
    {
        var encoded = elevation + TerrariumOffsetMeters;
        var red = (int)(encoded / ChannelLevels);
        var green = (int)encoded % ChannelLevels;
        var blue = (int)Math.Round((encoded - Math.Floor(encoded)) * ChannelLevels);
        return new SKColor((byte)red, (byte)green, (byte)blue);
    }
}
