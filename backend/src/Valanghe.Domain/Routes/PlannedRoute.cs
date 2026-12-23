using Valanghe.Domain.Geography;

namespace Valanghe.Domain.Routes;

public sealed class PlannedRoute
{
    private const int MinimumPoints = 2;
    private const double MaximumLengthMeters = 30_000;
    private const double MaximumSegmentLengthMeters = 50;
    private const string RouteTooShortCode = "route-too-short";
    private const string RouteTooLongCode = "route-too-long";

    public PlannedRoute(DateOnly outingDate, IReadOnlyList<GeoPoint> points)
    {
        if (points.Count < MinimumPoints)
        {
            throw new RouteValidationException(RouteTooShortCode, "Il percorso deve avere almeno due punti.");
        }

        Length = points.Zip(points.Skip(1), (from, to) => from.DistanceTo(to)).Sum();
        if (Length > MaximumLengthMeters)
        {
            throw new RouteValidationException(RouteTooLongCode, "Il percorso non può superare i 30 km.");
        }

        OutingDate = outingDate;
        Points = points;
    }

    public DateOnly OutingDate { get; }

    public IReadOnlyList<GeoPoint> Points { get; }

    public double Length { get; }

    public IReadOnlyList<RouteSegment> Segments()
    {
        var segments = new List<RouteSegment>();
        var distanceFromStart = 0.0;
        foreach (var (start, end) in Points.Zip(Points.Skip(1)).SelectMany(leg => SplitLeg(leg.First, leg.Second)))
        {
            var segment = new RouteSegment(segments.Count, start, end, distanceFromStart);
            segments.Add(segment);
            distanceFromStart += segment.Length;
        }

        return segments;
    }

    private static IEnumerable<(GeoPoint Start, GeoPoint End)> SplitLeg(GeoPoint from, GeoPoint to)
    {
        var parts = (int)Math.Ceiling(from.DistanceTo(to) / MaximumSegmentLengthMeters);

        return Enumerable.Range(0, parts).Select(part => (
            Interpolate(from, to, (double)part / parts),
            Interpolate(from, to, (double)(part + 1) / parts)));
    }

    private static GeoPoint Interpolate(GeoPoint from, GeoPoint to, double fraction) =>
        new(from.Latitude + (to.Latitude - from.Latitude) * fraction,
            from.Longitude + (to.Longitude - from.Longitude) * fraction);
}
