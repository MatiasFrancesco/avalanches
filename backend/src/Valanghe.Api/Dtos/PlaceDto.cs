using Valanghe.Domain.Routes;

namespace Valanghe.Api.Dtos;

public sealed record PlaceDto(string Name, string Detail, GeoPointDto Position)
{
    public static PlaceDto From(Place place) => new(place.Name, place.Detail, GeoPointDto.From(place.Position));
}
