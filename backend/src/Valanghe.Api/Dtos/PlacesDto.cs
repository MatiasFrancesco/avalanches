using Valanghe.Domain.Routes;

namespace Valanghe.Api.Dtos;

public sealed record PlacesDto(IReadOnlyList<PlaceDto> Places)
{
    public static PlacesDto From(IReadOnlyList<Place> places) => new([.. places.Select(PlaceDto.From)]);
}
