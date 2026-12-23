using Valanghe.Domain.Geography;

namespace Valanghe.Infrastructure.Tests.Sources.Mapterhorn;

// A zoom 14 il punto occidentale cade nella tile x=8706, quello orientale nella tile a est (x=8707), entrambe con y=5795.
internal static class TestTiles
{
    public const string UrlTemplate = "https://tiles.example.test/{z}/{x}/{y}.webp";
    public const int Zoom = 14;
    public const int SizePixels = 512;

    public static readonly GeoPoint PointInWesternTile = new(46.5, 11.3);
    public static readonly GeoPoint NearbyPointInWesternTile = new(46.5001, 11.3001);
    public static readonly GeoPoint PointInEasternTile = new(46.5, 11.33);
    public static readonly Uri WesternTileUri = new("https://tiles.example.test/14/8706/5795.webp");
    public static readonly Uri EasternTileUri = new("https://tiles.example.test/14/8707/5795.webp");
}
