using Valanghe.Domain.Bulletins;
using Valanghe.Domain.Geography;
using Valanghe.Domain.Tests.Geography;

namespace Valanghe.Domain.Tests.Bulletins;

public class AvalancheProblemTests
{
    private static readonly AvalancheProblem NorthernWindSlabAbove2200 = new(
        AvalancheProblemType.WindSlab,
        new AspectSet([Aspect.NW, Aspect.N, Aspect.NE]),
        new ElevationBand(ElevationBound.Meters(2200), upper: null),
        DayPeriod.AllDay);

    [Fact]
    public void Affects_IsTrue_WhenElevationAndAspectMatch()
    {
        var terrain = TerrainSamples.Slope(elevation: 2400, Aspect.N, slopeDegrees: 35);

        Assert.True(NorthernWindSlabAbove2200.Affects(terrain));
    }

    [Fact]
    public void Affects_IsFalse_WhenAspectDiffers()
    {
        var terrain = TerrainSamples.Slope(elevation: 2400, Aspect.S, slopeDegrees: 35);

        Assert.False(NorthernWindSlabAbove2200.Affects(terrain));
    }

    [Fact]
    public void Affects_IsFalse_WhenElevationOutsideBand()
    {
        var terrain = TerrainSamples.Slope(elevation: 2000, Aspect.N, slopeDegrees: 35);

        Assert.False(NorthernWindSlabAbove2200.Affects(terrain));
    }

    [Fact]
    public void Affects_IsFalse_ForFlatTerrain()
    {
        var everywhere = NorthernWindSlabAbove2200 with { Aspects = AspectSet.All };

        Assert.False(everywhere.Affects(TerrainSamples.Flat(elevation: 2400)));
    }
}
