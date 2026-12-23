using Valanghe.Domain.Bulletins;

namespace Valanghe.Domain.Routes;

public sealed record RouteSummary(
    double LengthMeters,
    double AscentMeters,
    double? MaxElevationMeters,
    DangerLevel? HighestDangerLevel,
    IReadOnlyDictionary<AttentionLevel, int> CountsByLevel)
{
    public static RouteSummary From(double lengthMeters, IReadOnlyList<SegmentAssessment> segments)
    {
        var elevations = KnownElevations(segments);

        return new RouteSummary(
            lengthMeters,
            Ascent(elevations),
            elevations.Count == 0 ? null : elevations.Max(),
            HighestDangerLevelOf(segments),
            CountByLevel(segments));
    }

    private static List<double> KnownElevations(IReadOnlyList<SegmentAssessment> segments) =>
        [.. segments.Select(segment => segment.Terrain?.Elevation).OfType<double>()];

    private static double Ascent(List<double> elevations) =>
        elevations.Zip(elevations.Skip(1), (from, to) => Math.Max(0, to - from)).Sum();

    private static DangerLevel? HighestDangerLevelOf(IReadOnlyList<SegmentAssessment> segments) =>
        segments
            .Select(segment => segment.Assessment?.DangerLevel)
            .OfType<DangerLevel>()
            .MaxBy(dangerLevel => dangerLevel.Value);

    private static Dictionary<AttentionLevel, int> CountByLevel(IReadOnlyList<SegmentAssessment> segments) =>
        Enum.GetValues<AttentionLevel>()
            .ToDictionary(level => level, level => segments.Count(segment => segment.Level == level));
}
