using Valanghe.Domain.Geography;

namespace Valanghe.Infrastructure.Sources.Mapterhorn;

// Proiezione Web Mercator delle tile "slippy map": x verso est, y verso sud, origine a nord-ovest.
public sealed record TileCoordinates(int X, int Y, double PixelX, double PixelY)
{
    private const double FullCircleDegrees = 360;
    private const double HalfCircleDegrees = 180;

    public static TileCoordinates ForPoint(GeoPoint point, int zoom, int tileSize)
    {
        var tilesPerSide = Math.Pow(2, zoom);
        var latitudeRadians = double.DegreesToRadians(point.Latitude);
        var tileX = (point.Longitude + HalfCircleDegrees) / FullCircleDegrees * tilesPerSide;
        var tileY = (1 - Math.Log(Math.Tan(latitudeRadians) + 1 / Math.Cos(latitudeRadians)) / Math.PI) / 2 * tilesPerSide;

        return new TileCoordinates(
            (int)Math.Floor(tileX),
            (int)Math.Floor(tileY),
            (tileX - Math.Floor(tileX)) * tileSize,
            (tileY - Math.Floor(tileY)) * tileSize);
    }
}
