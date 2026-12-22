using Valanghe.Domain.Geography;

namespace Valanghe.Domain.Tests.Geography;

public class TerrainSampleTests
{
    private const double GridSpacingMeters = 10;

    [Theory]
    [InlineData(8)]
    [InlineData(10)]
    public void ElevationGrid_Throws_WhenNotNineValues(int count)
    {
        var elevations = Enumerable.Repeat(2000.0, count).ToArray();

        Assert.Throws<ArgumentException>(() => new ElevationGrid(elevations, GridSpacingMeters));
    }

    [Theory]
    [InlineData(double.NaN)]
    [InlineData(double.PositiveInfinity)]
    public void ElevationGrid_Throws_WhenAValueIsNotFinite(double invalidElevation)
    {
        var elevations = Enumerable.Repeat(2000.0, 9).ToArray();
        elevations[4] = invalidElevation;

        Assert.Throws<ArgumentException>(() => new ElevationGrid(elevations, GridSpacingMeters));
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-10)]
    public void ElevationGrid_Throws_WhenSpacingIsNotPositive(double spacing)
    {
        var elevations = Enumerable.Repeat(2000.0, 9).ToArray();

        Assert.Throws<ArgumentOutOfRangeException>(() => new ElevationGrid(elevations, spacing));
    }

    [Fact]
    public void FromElevationGrid_ReturnsZeroSlopeAndNoAspect_ForFlatGrid()
    {
        var flat = new ElevationGrid(Enumerable.Repeat(2000.0, 9).ToArray(), GridSpacingMeters);

        var sample = TerrainSample.FromElevationGrid(flat);

        Assert.Equal(0, sample.SlopeDegrees, tolerance: 0.001);
        Assert.Null(sample.Aspect);
    }

    [Fact]
    public void FromElevationGrid_ReturnsSlope_ForUniformIncline()
    {
        var incline = InclineRisingTowards(northRise: ThirtyDegreeRise, eastRise: 0);

        var sample = TerrainSample.FromElevationGrid(incline);

        Assert.Equal(30, sample.SlopeDegrees, tolerance: 0.5);
    }

    [Theory]
    [InlineData(-1, -1, Aspect.NE)]
    [InlineData(1, 0, Aspect.S)]
    public void FromElevationGrid_ReturnsAspectOfSteepestDescent(int northDirection, int eastDirection, Aspect expected)
    {
        var directionLength = Math.Sqrt(northDirection * northDirection + eastDirection * eastDirection);
        var incline = InclineRisingTowards(
            northRise: ThirtyDegreeRise * northDirection / directionLength,
            eastRise: ThirtyDegreeRise * eastDirection / directionLength);

        var sample = TerrainSample.FromElevationGrid(incline);

        Assert.Equal(expected, sample.Aspect);
    }

    [Fact]
    public void FromElevationGrid_ReturnsNoAspect_BelowFiveDegrees()
    {
        var fourDegreeRise = GridSpacingMeters * Math.Tan(double.DegreesToRadians(4));
        var gentleIncline = InclineRisingTowards(northRise: fourDegreeRise, eastRise: 0);

        var sample = TerrainSample.FromElevationGrid(gentleIncline);

        Assert.Null(sample.Aspect);
    }

    [Fact]
    public void FromElevationGrid_UsesCentralElevation()
    {
        var incline = InclineRisingTowards(northRise: ThirtyDegreeRise, eastRise: ThirtyDegreeRise);

        var sample = TerrainSample.FromElevationGrid(incline);

        Assert.Equal(incline.Elevations[4], sample.Elevation);
    }

    [Theory]
    [InlineData(29, false)]
    [InlineData(30.5, true)]
    [InlineData(40, true)]
    public void IsSteep_IsTrueFromThirtyDegrees(double slopeDegrees, bool expected)
    {
        var rise = GridSpacingMeters * Math.Tan(double.DegreesToRadians(slopeDegrees));

        var sample = TerrainSample.FromElevationGrid(InclineRisingTowards(northRise: rise, eastRise: 0));

        Assert.Equal(expected, sample.IsSteep);
    }

    [Fact]
    public void SamplePointsAround_ReturnsNinePointsInGridOrder()
    {
        var center = new GeoPoint(46.5, 11.3);

        var points = ElevationGrid.SamplePointsAround(center, GridSpacingMeters);

        var expectedNorthEastOffsets = new (int North, int East)[]
        {
            (1, -1), (1, 0), (1, 1),
            (0, -1), (0, 0), (0, 1),
            (-1, -1), (-1, 0), (-1, 1),
        };
        Assert.Equal(expectedNorthEastOffsets.Length, points.Count);
        for (var index = 0; index < points.Count; index++)
        {
            var (north, east) = expectedNorthEastOffsets[index];
            var expectedPoint = center.Offset(north * GridSpacingMeters, east * GridSpacingMeters);
            Assert.Equal(0, points[index].DistanceTo(expectedPoint), tolerance: 0.01);
        }
    }

    private static double ThirtyDegreeRise => GridSpacingMeters * Math.Tan(double.DegreesToRadians(30));

    private static ElevationGrid InclineRisingTowards(double northRise, double eastRise) =>
        TerrainSamples.InclineGrid(centralElevation: 2000, northRise, eastRise);
}
