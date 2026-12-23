namespace Valanghe.Api.Dtos;

public sealed record RouteAssessmentRequestDto(DateOnly OutingDate, IReadOnlyList<GeoPointDto> Points);
