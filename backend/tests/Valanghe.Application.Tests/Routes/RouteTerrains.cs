using Valanghe.Domain.Geography;

namespace Valanghe.Application.Tests.Routes;

/// <summary>
/// Un percorso di 80 m verso nord, diviso in due tratti da 40 m: il primo su un pendio esposto a nord,
/// il secondo sul fondovalle pianeggiante (o dove il modello del terreno non ha dati).
/// </summary>
internal static class RouteTerrains
{
    private const double MeanEarthRadiusMeters = 6_371_000;
    private const double SegmentLengthMeters = 40;
    private const double SlopeElevationMeters = 2400;
    private const double SlopeDegrees = 35;
    private const double ValleyElevationMeters = 1800;

    private static readonly double MetersPerDegreeOfLatitude = MeanEarthRadiusMeters * Math.PI / 180;

    public static GeoPoint Start { get; } = new(46.5, 11.3);

    public static IReadOnlyList<GeoPoint> NorthwardRoute { get; } =
        [Start, Start.Offset(northMeters: 2 * SegmentLengthMeters, eastMeters: 0)];

    public static double? SteepNorthSlopeThenFlatValley(GeoPoint point) =>
        IsOnSecondSegment(point) ? ValleyElevationMeters : SteepNorthSlope(point);

    public static double? SteepNorthSlopeThenNoData(GeoPoint point) =>
        IsOnSecondSegment(point) ? null : SteepNorthSlope(point);

    private static bool IsOnSecondSegment(GeoPoint point) => MetersNorthOfStart(point) >= SegmentLengthMeters;

    private static double SteepNorthSlope(GeoPoint point)
    {
        var metersNorthOfSlopeCenter = MetersNorthOfStart(point) - SegmentLengthMeters / 2;
        return SlopeElevationMeters - metersNorthOfSlopeCenter * Math.Tan(double.DegreesToRadians(SlopeDegrees));
    }

    private static double MetersNorthOfStart(GeoPoint point) =>
        (point.Latitude - Start.Latitude) * MetersPerDegreeOfLatitude;
}
