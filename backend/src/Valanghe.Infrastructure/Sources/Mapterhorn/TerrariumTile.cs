using SkiaSharp;

namespace Valanghe.Infrastructure.Sources.Mapterhorn;

public sealed class TerrariumTile
{
    private const double TerrariumOffsetMeters = 32_768;
    private const double ChannelLevels = 256;
    private const double PixelCenterOffset = 0.5;

    private readonly double[,] _elevations;

    private TerrariumTile(double[,] elevations)
    {
        _elevations = elevations;
    }

    public static TerrariumTile Decode(byte[] image)
    {
        using var bitmap = SKBitmap.Decode(image)
            ?? throw new InvalidDataException("La tile di elevazione non è un'immagine leggibile.");
        var elevations = new double[bitmap.Height, bitmap.Width];
        for (var row = 0; row < bitmap.Height; row++)
        {
            for (var column = 0; column < bitmap.Width; column++)
            {
                elevations[row, column] = DecodeElevation(bitmap.GetPixel(column, row));
            }
        }

        return new TerrariumTile(elevations);
    }

    private int LastColumn => _elevations.GetLength(1) - 1;

    private int LastRow => _elevations.GetLength(0) - 1;

    // Il valore di un pixel vale al suo centro: si interpola tra i quattro centri più vicini.
    public double ElevationAt(double pixelX, double pixelY)
    {
        var x = Math.Clamp(pixelX - PixelCenterOffset, 0, LastColumn);
        var y = Math.Clamp(pixelY - PixelCenterOffset, 0, LastRow);
        var left = (int)Math.Floor(x);
        var top = (int)Math.Floor(y);
        var right = Math.Min(left + 1, LastColumn);
        var bottom = Math.Min(top + 1, LastRow);
        var horizontalWeight = x - left;
        var verticalWeight = y - top;

        var topElevation = double.Lerp(_elevations[top, left], _elevations[top, right], horizontalWeight);
        var bottomElevation = double.Lerp(_elevations[bottom, left], _elevations[bottom, right], horizontalWeight);
        return double.Lerp(topElevation, bottomElevation, verticalWeight);
    }

    private static double DecodeElevation(SKColor color) =>
        color.Red * ChannelLevels + color.Green + color.Blue / ChannelLevels - TerrariumOffsetMeters;
}
