using Valanghe.Domain.Bulletins;
using Valanghe.Domain.Geography;
using Valanghe.Domain.Regions;

namespace Valanghe.Domain.Routes;

public sealed record SegmentAssessment
{
    private SegmentAssessment(
        RouteSegment segment,
        TerrainSample? terrain,
        TerrainAssessment? assessment,
        UnavailabilityReason? unavailability)
    {
        Segment = segment;
        Terrain = terrain;
        Assessment = assessment;
        Unavailability = unavailability;
    }

    public RouteSegment Segment { get; }

    public MicroRegionId? RegionId { get; init; }

    public string? RegionName { get; init; }

    public TerrainSample? Terrain { get; }

    public TerrainAssessment? Assessment { get; }

    public UnavailabilityReason? Unavailability { get; }

    public AttentionLevel Level => Assessment?.Level ?? AttentionLevel.DataUnavailable;

    public static SegmentAssessment Assessed(RouteSegment segment, TerrainSample terrain, TerrainAssessment assessment) =>
        new(segment, terrain, assessment, unavailability: null);

    public static SegmentAssessment Unavailable(RouteSegment segment, UnavailabilityReason reason) =>
        new(segment, terrain: null, assessment: null, reason);
}
