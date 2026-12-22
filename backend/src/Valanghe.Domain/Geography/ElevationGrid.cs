namespace Valanghe.Domain.Geography;

public sealed class ElevationGrid
{
    private const int PointCount = 9;

    public ElevationGrid(IReadOnlyList<double> elevations, double spacing)
    {
        if (elevations.Count != PointCount)
        {
            throw new ArgumentException($"Una griglia di quote ha esattamente {PointCount} valori.", nameof(elevations));
        }

        if (!elevations.All(double.IsFinite))
        {
            throw new ArgumentException("Le quote della griglia devono essere numeri finiti.", nameof(elevations));
        }

        ArgumentOutOfRangeException.ThrowIfNegativeOrZero(spacing);
        Elevations = [.. elevations];
        Spacing = spacing;
    }

    public IReadOnlyList<double> Elevations { get; }

    public double Spacing { get; }

    public static IReadOnlyList<GeoPoint> SamplePointsAround(GeoPoint center, double spacing)
    {
        var points = new List<GeoPoint>(PointCount);
        for (var northSteps = 1; northSteps >= -1; northSteps--)
        {
            for (var eastSteps = -1; eastSteps <= 1; eastSteps++)
            {
                points.Add(center.Offset(northSteps * spacing, eastSteps * spacing));
            }
        }

        return points;
    }
}
