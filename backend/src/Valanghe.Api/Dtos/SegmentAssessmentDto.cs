using Valanghe.Domain.Bulletins;
using Valanghe.Domain.Routes;

namespace Valanghe.Api.Dtos;

public sealed record SegmentAssessmentDto(
    int Index,
    GeoPointDto Start,
    GeoPointDto End,
    double DistanceFromStartMeters,
    double LengthMeters,
    AttentionLevel Level,
    string? RegionId,
    string? RegionName,
    TerrainDto? Terrain,
    DangerLevelDto? DangerLevel,
    DayPeriod? DangerLevelPeriod,
    IReadOnlyList<AvalancheProblemDto> MatchedProblems,
    bool DangerVariesDuringDay,
    bool UsesTreelineEstimate,
    bool IsDiffuseHighDanger,
    UnavailabilityReason? UnavailabilityReason)
{
    public static SegmentAssessmentDto From(SegmentAssessment segmentAssessment)
    {
        var segment = segmentAssessment.Segment;
        var assessment = segmentAssessment.Assessment;
        return new SegmentAssessmentDto(
            segment.Index,
            GeoPointDto.From(segment.Start),
            GeoPointDto.From(segment.End),
            segment.DistanceFromStart,
            segment.Length,
            segmentAssessment.Level,
            segmentAssessment.RegionId?.Value,
            segmentAssessment.RegionName,
            segmentAssessment.Terrain is null ? null : TerrainDto.From(segmentAssessment.Terrain),
            assessment is null ? null : DangerLevelDto.From(assessment.DangerLevel),
            assessment?.DangerLevelPeriod,
            [.. (assessment?.MatchedProblems ?? []).Select(AvalancheProblemDto.From)],
            assessment?.DangerVariesDuringDay ?? false,
            assessment?.UsesTreelineEstimate ?? false,
            assessment?.IsDiffuseHighDanger ?? false,
            segmentAssessment.Unavailability);
    }
}
