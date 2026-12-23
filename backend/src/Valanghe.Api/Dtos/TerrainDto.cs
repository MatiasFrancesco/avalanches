using Valanghe.Domain.Geography;

namespace Valanghe.Api.Dtos;

// L'esposizione è una stringa e non un enum: il contratto la vuole maiuscola ("NE"), non in camelCase.
public sealed record TerrainDto(double ElevationMeters, double SlopeDegrees, string? Aspect)
{
    public static TerrainDto From(TerrainSample terrain) =>
        new(terrain.Elevation, terrain.SlopeDegrees, terrain.Aspect?.ToString());
}
