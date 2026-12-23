using Valanghe.Domain.Geography;
using Valanghe.Domain.Routes;

namespace Valanghe.Domain.Tests.Routes;

public class PlannedRouteTests
{
    private static readonly DateOnly OutingDate = new(2026, 12, 22);

    [Fact]
    public void Constructor_ThrowsRouteTooShort_WithFewerThanTwoPoints()
    {
        var exception = Assert.Throws<RouteValidationException>(
            () => new PlannedRoute(OutingDate, [new GeoPoint(46.5, 11.3)]));

        Assert.Equal("route-too-short", exception.ErrorCode);
    }

    [Fact]
    public void Constructor_ThrowsRouteTooLong_Beyond30Km()
    {
        var start = new GeoPoint(46.5, 11.3);
        var end = start.Offset(northMeters: 30_001, eastMeters: 0);

        var exception = Assert.Throws<RouteValidationException>(() => new PlannedRoute(OutingDate, [start, end]));

        Assert.Equal("route-too-long", exception.ErrorCode);
    }

    [Fact]
    public void OutingDate_IsThePlannedDate()
    {
        var start = new GeoPoint(46.5, 11.3);

        var route = new PlannedRoute(OutingDate, [start, start.Offset(northMeters: 300, eastMeters: 0)]);

        Assert.Equal(OutingDate, route.OutingDate);
    }

    [Fact]
    public void Length_SumsDistancesBetweenPoints()
    {
        var start = new GeoPoint(46.5, 11.3);
        var middle = start.Offset(northMeters: 300, eastMeters: 0);
        var end = middle.Offset(northMeters: 0, eastMeters: 400);

        var route = new PlannedRoute(OutingDate, [start, middle, end]);

        Assert.Equal(start.DistanceTo(middle) + middle.DistanceTo(end), route.Length, tolerance: 1e-6);
    }

    [Fact]
    public void Segments_AreAtMost50Meters()
    {
        var start = new GeoPoint(46.5, 11.3);
        var end = start.Offset(northMeters: 1_234, eastMeters: 567);

        var segments = new PlannedRoute(OutingDate, [start, end]).Segments();

        Assert.NotEmpty(segments);
        Assert.All(segments, segment => Assert.InRange(segment.Length, 0.1, 50));
    }

    [Fact]
    public void Segments_SplitEachLegIntoEqualParts()
    {
        var start = new GeoPoint(46.5, 11.3);
        var corner = start.Offset(northMeters: 120, eastMeters: 0);
        var end = corner.Offset(northMeters: 0, eastMeters: 30);

        var lengths = new PlannedRoute(OutingDate, [start, corner, end]).Segments().Select(segment => segment.Length);

        Assert.Equal([40, 40, 40, 30], lengths, (expected, actual) => Math.Abs(expected - actual) < 0.01);
    }

    [Fact]
    public void Segments_HaveProgressiveIndexAndDistanceFromStart()
    {
        var start = new GeoPoint(46.5, 11.3);
        var corner = start.Offset(northMeters: 120, eastMeters: 0);
        var end = corner.Offset(northMeters: 0, eastMeters: 30);

        var segments = new PlannedRoute(OutingDate, [start, corner, end]).Segments();

        Assert.Equal([0, 1, 2, 3], segments.Select(segment => segment.Index));
        Assert.Equal(
            [0, 40, 80, 120],
            segments.Select(segment => segment.DistanceFromStart),
            (expected, actual) => Math.Abs(expected - actual) < 0.01);
    }

    [Fact]
    public void Segments_ExposeMidpoint()
    {
        var start = new GeoPoint(46.5, 11.3);
        var end = start.Offset(northMeters: 40, eastMeters: 0);

        var segment = Assert.Single(new PlannedRoute(OutingDate, [start, end]).Segments());

        Assert.Equal(20, start.DistanceTo(segment.Midpoint), tolerance: 0.01);
        Assert.Equal(20, end.DistanceTo(segment.Midpoint), tolerance: 0.01);
    }
}
