using Valanghe.Domain.Geography;

namespace Valanghe.Domain.Bulletins;

public sealed record AvalancheProblem(
    AvalancheProblemType Type,
    AspectSet Aspects,
    ElevationBand Elevation,
    DayPeriod Period)
{
    public bool Affects(TerrainSample terrain) =>
        terrain.Aspect is { } aspect && Aspects.Contains(aspect) && Elevation.Contains(terrain.Elevation);
}
