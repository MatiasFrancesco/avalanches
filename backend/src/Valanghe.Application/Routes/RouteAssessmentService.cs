using Valanghe.Application.Bulletins;
using Valanghe.Application.Regions;
using Valanghe.Domain.Bulletins;
using Valanghe.Domain.Geography;
using Valanghe.Domain.Regions;
using Valanghe.Domain.Routes;

namespace Valanghe.Application.Routes;

public sealed class RouteAssessmentService(
    IBulletinRepository bulletins,
    IMicroRegionLocator locator,
    ITerrainModel terrain,
    TimeProvider timeProvider)
{
    private const double GridSpacingMeters = 10;
    private const int GridPointCount = 9;

    public async Task<RouteAssessment> AssessAsync(
        DateOnly outingDate,
        IReadOnlyList<GeoPoint> points,
        CancellationToken cancellationToken)
    {
        OutingDatePolicy.EnsureAllowed(outingDate, BulletinCalendar.Today(timeProvider));
        var route = new PlannedRoute(outingDate, points);
        var bulletin = await FindValidBulletinAsync(outingDate, cancellationToken);
        var segmentAssessments = bulletin is null
            ? WithoutValidBulletin(route.Segments())
            : await AssessSegmentsAsync(route.Segments(), bulletin, cancellationToken);

        return new RouteAssessment(
            outingDate,
            bulletin,
            segmentAssessments,
            RouteSummary.From(route.Length, segmentAssessments),
            EquipmentList.For(segmentAssessments),
            AttributionsFor(bulletin, segmentAssessments));
    }

    private List<string> AttributionsFor(Bulletin? bulletin, IReadOnlyList<SegmentAssessment> segmentAssessments)
    {
        var avalancheServices = bulletin is null
            ? []
            : segmentAssessments
                .Select(segment => segment.RegionId)
                .OfType<MicroRegionId>()
                .Select(bulletin.Source.AttributionFor)
                .Distinct();

        return [.. avalancheServices, terrain.Attribution];
    }

    private async Task<Bulletin?> FindValidBulletinAsync(DateOnly outingDate, CancellationToken cancellationToken)
    {
        var bulletin = await bulletins.FindAsync(outingDate, cancellationToken);
        return bulletin is null || bulletin.IsExpiredAt(timeProvider.GetUtcNow()) ? null : bulletin;
    }

    private static List<SegmentAssessment> WithoutValidBulletin(IReadOnlyList<RouteSegment> segments) =>
        [.. segments.Select(segment => SegmentAssessment.Unavailable(segment, UnavailabilityReason.NoValidBulletin))];

    private async Task<List<SegmentAssessment>> AssessSegmentsAsync(
        IReadOnlyList<RouteSegment> segments,
        Bulletin bulletin,
        CancellationToken cancellationToken)
    {
        var terrainSamples = await SampleTerrainAsync(segments, cancellationToken);

        var assessments = new List<SegmentAssessment>(segments.Count);
        foreach (var (segment, terrainSample) in segments.Zip(terrainSamples))
        {
            assessments.Add(await AssessSegmentAsync(segment, terrainSample, bulletin, cancellationToken));
        }

        return assessments;
    }

    // Una sola richiesta per tutte le griglie: il modello del terreno può scaricare le tile in parallelo.
    private async Task<IReadOnlyList<TerrainSample?>> SampleTerrainAsync(
        IReadOnlyList<RouteSegment> segments,
        CancellationToken cancellationToken)
    {
        var gridPoints = segments
            .SelectMany(segment => ElevationGrid.SamplePointsAround(segment.Midpoint, GridSpacingMeters))
            .ToList();
        var elevations = await terrain.GetElevationsAsync(gridPoints, cancellationToken);

        return [.. elevations.Chunk(GridPointCount).Select(ToTerrainSample)];
    }

    private static TerrainSample? ToTerrainSample(double?[] gridElevations) =>
        gridElevations.Any(elevation => elevation is null)
            ? null
            : TerrainSample.FromElevationGrid(
                new ElevationGrid([.. gridElevations.Select(elevation => elevation!.Value)], GridSpacingMeters));

    private async Task<SegmentAssessment> AssessSegmentAsync(
        RouteSegment segment,
        TerrainSample? terrainSample,
        Bulletin bulletin,
        CancellationToken cancellationToken)
    {
        if (await locator.LocateAsync(segment.Midpoint, cancellationToken) is not MicroRegionLookup.Found lookup
            || !bulletin.TryGetForecast(lookup.RegionId, out var forecast))
        {
            return SegmentAssessment.Unavailable(segment, UnavailabilityReason.RegionNotCovered);
        }

        var assessment = AssessInRegion(segment, terrainSample, forecast);
        return assessment with { RegionId = forecast.RegionId, RegionName = forecast.RegionName };
    }

    private static SegmentAssessment AssessInRegion(RouteSegment segment, TerrainSample? terrainSample, RegionForecast forecast)
    {
        if (terrainSample is null)
        {
            return SegmentAssessment.Unavailable(segment, UnavailabilityReason.TerrainMissing);
        }

        if (!forecast.IsRatedAt(terrainSample.Elevation))
        {
            return SegmentAssessment.Unavailable(segment, UnavailabilityReason.NoRating);
        }

        return SegmentAssessment.Assessed(segment, terrainSample, forecast.Assess(terrainSample));
    }
}
