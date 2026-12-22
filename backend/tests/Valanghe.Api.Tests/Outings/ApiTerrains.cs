using Valanghe.Application.Routes;
using Valanghe.Domain.Geography;

namespace Valanghe.Api.Tests.Outings;

/// <summary>
/// Un percorso di 80 m verso nord, diviso in due tratti da 40 m: il primo su un pendio di 35° esposto a nord
/// centrato a 2400 m, il secondo sul fondovalle pianeggiante a 1800 m.
/// </summary>
internal sealed class ApiTerrains : ITerrainModel
{
    public const string TerrainAttribution = "Dati del terreno: modello di prova";

    private const double MeanEarthRadiusMeters = 6_371_000;
    private const double SegmentLengthMeters = 40;
    private const double SlopeElevationMeters = 2400;
    private const double SlopeDegrees = 35;
    private const double ValleyElevationMeters = 1800;

    private static readonly double MetersPerDegreeOfLatitude = MeanEarthRadiusMeters * Math.PI / 180;

    public static GeoPoint Start { get; } = new(46.5, 11.3);

    public static GeoPoint End { get; } = Start.Offset(northMeters: 2 * SegmentLengthMeters, eastMeters: 0);

    public string Attribution => TerrainAttribution;

    public Task<IReadOnlyList<double?>> GetElevationsAsync(IReadOnlyList<GeoPoint> points, CancellationToken cancellationToken) =>
        Task.FromResult<IReadOnlyList<double?>>([.. points.Select(SteepNorthSlopeThenFlatValley)]);

    private static double? SteepNorthSlopeThenFlatValley(GeoPoint point)
    {
        var metersNorthOfStart = (point.Latitude - Start.Latitude) * MetersPerDegreeOfLatitude;
        return metersNorthOfStart >= SegmentLengthMeters
            ? ValleyElevationMeters
            : SlopeElevationMeters - (metersNorthOfStart - SegmentLengthMeters / 2) * Math.Tan(double.DegreesToRadians(SlopeDegrees));
    }
}
