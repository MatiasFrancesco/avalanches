using Valanghe.Domain.Bulletins;
using Valanghe.Domain.Routes;

namespace Valanghe.Application.Routes;

public sealed record RouteAssessment(
    DateOnly OutingDate,
    Bulletin? Bulletin,
    IReadOnlyList<SegmentAssessment> Segments,
    RouteSummary Summary,
    EquipmentList Equipment,
    IReadOnlyList<string> Attributions);
