using Valanghe.Domain.Routes;

namespace Valanghe.Api.Dtos;

public sealed record RouteSummaryDto(
    double LengthMeters,
    double AscentMeters,
    double? MaxElevationMeters,
    DangerLevelDto? HighestDangerLevel,
    CountsByLevelDto CountsByLevel)
{
    public static RouteSummaryDto From(RouteSummary summary) =>
        new(
            summary.LengthMeters,
            summary.AscentMeters,
            summary.MaxElevationMeters,
            summary.HighestDangerLevel is null ? null : DangerLevelDto.From(summary.HighestDangerLevel),
            CountsByLevelDto.From(summary.CountsByLevel));
}
