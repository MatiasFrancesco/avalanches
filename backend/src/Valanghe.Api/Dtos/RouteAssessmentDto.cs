using Valanghe.Application.Routes;

namespace Valanghe.Api.Dtos;

public sealed record RouteAssessmentDto(
    DateOnly OutingDate,
    BulletinInfoDto? Bulletin,
    IReadOnlyList<SegmentAssessmentDto> Segments,
    RouteSummaryDto Summary,
    EquipmentDto Equipment,
    IReadOnlyList<string> Attributions)
{
    // La valutazione usa solo un bollettino valido: se è presente, non è scaduto.
    public static RouteAssessmentDto From(RouteAssessment assessment) =>
        new(
            assessment.OutingDate,
            assessment.Bulletin is null ? null : BulletinInfoDto.From(assessment.Bulletin, isExpired: false),
            [.. assessment.Segments.Select(SegmentAssessmentDto.From)],
            RouteSummaryDto.From(assessment.Summary),
            EquipmentDto.From(assessment.Equipment),
            assessment.Attributions);
}
