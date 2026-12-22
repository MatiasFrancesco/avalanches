using Valanghe.Infrastructure.Sources.Mapterhorn;

namespace Valanghe.Infrastructure.Tests.Sources.Mapterhorn;

public class TerrariumTileTests
{
    [Fact]
    public void ElevationAt_DecodesTerrariumPixel()
    {
        var tile = TerrariumTile.Decode(TerrariumImages.EncodeWebp(new double[,] { { 2400.5, 2400.5 }, { 2400.5, 2400.5 } }));

        Assert.Equal(2400.5, tile.ElevationAt(pixelX: 1, pixelY: 1), tolerance: 1e-6);
    }

    [Theory]
    [InlineData(1.0, 1.0, 1150)]
    [InlineData(1.0, 0.5, 1050)]
    [InlineData(0.5, 1.0, 1100)]
    public void ElevationAt_InterpolatesBilinearly(double pixelX, double pixelY, double expectedElevation)
    {
        var tile = TerrariumTile.Decode(TerrariumImages.EncodeWebp(new double[,] { { 1000, 1100 }, { 1200, 1300 } }));

        Assert.Equal(expectedElevation, tile.ElevationAt(pixelX, pixelY), tolerance: 1e-6);
    }
}
