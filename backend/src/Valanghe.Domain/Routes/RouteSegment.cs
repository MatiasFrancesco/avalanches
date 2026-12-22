using Valanghe.Domain.Geography;

namespace Valanghe.Domain.Routes;

public sealed record RouteSegment(int Index, GeoPoint Start, GeoPoint End, double DistanceFromStart)
{
    public double Length => Start.DistanceTo(End);

    public GeoPoint Midpoint => new((Start.Latitude + End.Latitude) / 2, (Start.Longitude + End.Longitude) / 2);
}
