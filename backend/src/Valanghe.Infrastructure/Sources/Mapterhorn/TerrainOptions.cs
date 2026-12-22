namespace Valanghe.Infrastructure.Sources.Mapterhorn;

public sealed class TerrainOptions
{
    public required string TileUrlTemplate { get; init; }

    public required int Zoom { get; init; }

    public required int CacheSizeTiles { get; init; }
}
