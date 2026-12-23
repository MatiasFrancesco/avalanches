using Valanghe.Domain.Bulletins;
using Valanghe.Domain.Geography;
using Valanghe.Domain.Routes;
using Valanghe.Domain.Tests.Geography;

namespace Valanghe.Domain.Tests.Routes;

public class RouteSummaryTests
{
    private const double RouteLengthMeters = 200;
    private static readonly GeoPoint Start = new(46.5, 11.3);

    [Fact]
    public void From_KeepsRouteLength()
    {
        var summary = RouteSummary.From(RouteLengthMeters, [Assessed(2000)]);

        Assert.Equal(RouteLengthMeters, summary.LengthMeters);
    }

    [Fact]
    public void From_SumsOnlyPositiveElevationDifferences()
    {
        var summary = RouteSummary.From(
            RouteLengthMeters,
            [Assessed(2000), Assessed(2100), Assessed(2050), Assessed(2200)]);

        Assert.Equal(250, summary.AscentMeters, tolerance: 1e-6);
    }

    [Fact]
    public void From_ReturnsMaxElevation()
    {
        var summary = RouteSummary.From(RouteLengthMeters, [Assessed(2000), Assessed(2300), Assessed(2100)]);

        Assert.Equal(2300, summary.MaxElevationMeters);
    }

    [Fact]
    public void From_ReturnsHighestDangerLevel()
    {
        var summary = RouteSummary.From(
            RouteLengthMeters,
            [Assessed(2000, dangerLevel: 2), Assessed(2300, dangerLevel: 4), Assessed(2100, dangerLevel: 3)]);

        Assert.Equal(new DangerLevel(4), summary.HighestDangerLevel);
    }

    [Fact]
    public void From_CountsSegmentsForEveryLevel()
    {
        var summary = RouteSummary.From(
            RouteLengthMeters,
            [Assessed(2000, AttentionLevel.Critical), Assessed(2100, AttentionLevel.Critical), Assessed(2200, AttentionLevel.NoMatch)]);

        Assert.Equal(
            new Dictionary<AttentionLevel, int>
            {
                [AttentionLevel.Critical] = 2,
                [AttentionLevel.ToEvaluate] = 0,
                [AttentionLevel.NoMatch] = 1,
                [AttentionLevel.DataUnavailable] = 0,
            },
            summary.CountsByLevel);
    }

    [Fact]
    public void From_HasNoMaxElevationOrDanger_WhenNoSegmentHasData()
    {
        var summary = RouteSummary.From(RouteLengthMeters, [Unavailable(), Unavailable()]);

        Assert.Null(summary.MaxElevationMeters);
        Assert.Null(summary.HighestDangerLevel);
    }

    private static SegmentAssessment Unavailable() =>
        SegmentAssessment.Unavailable(Segment(), UnavailabilityReason.NoValidBulletin);

    private static SegmentAssessment Assessed(double elevation, AttentionLevel level = AttentionLevel.NoMatch, int dangerLevel = 2)
    {
        return SegmentAssessment.Assessed(Segment(), TerrainSamples.Flat(elevation), new TerrainAssessment(level, new DangerLevel(dangerLevel)));
    }

    private static RouteSegment Segment() => new(0, Start, Start.Offset(northMeters: 40, eastMeters: 0), 0);
}
