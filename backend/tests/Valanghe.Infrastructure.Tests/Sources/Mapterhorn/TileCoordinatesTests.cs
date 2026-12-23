using Valanghe.Domain.Geography;
using Valanghe.Infrastructure.Sources.Mapterhorn;

namespace Valanghe.Infrastructure.Tests.Sources.Mapterhorn;

public class TileCoordinatesTests
{
    [Fact]
    public void TileCoordinates_ForPoint_ReturnsTileAndPixel()
    {
        var coordinates = TileCoordinates.ForPoint(new GeoPoint(46.5, 11.3), zoom: 14, tileSize: 512);

        Assert.Equal((8706, 5795), (coordinates.X, coordinates.Y));
        Assert.Equal(141.0844, coordinates.PixelX, tolerance: 1e-3);
        Assert.Equal(457.5767, coordinates.PixelY, tolerance: 1e-3);
    }
}
