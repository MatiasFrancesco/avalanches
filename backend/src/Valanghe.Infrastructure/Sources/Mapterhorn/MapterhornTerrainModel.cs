using System.Globalization;
using System.Net;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;
using Valanghe.Application.Routes;
using Valanghe.Domain.Geography;

namespace Valanghe.Infrastructure.Sources.Mapterhorn;

public sealed class MapterhornTerrainModel(
    HttpClient httpClient,
    IOptions<TerrainOptions> options,
    [FromKeyedServices(MapterhornTerrainModel.TileCacheKey)] IMemoryCache tileCache) : ITerrainModel
{
    // Il client HTTP tipizzato è transient: la cache delle tile vive a parte, come singleton con chiave.
    public const string TileCacheKey = "terrain-tiles";

    private const int TileSizePixels = 512;

    public string Attribution => "Dati del terreno: © Mapterhorn e fonti indicate";

    public async Task<IReadOnlyList<double?>> GetElevationsAsync(IReadOnlyList<GeoPoint> points, CancellationToken cancellationToken)
    {
        var pointCoordinates = points
            .Select(point => TileCoordinates.ForPoint(point, options.Value.Zoom, TileSizePixels))
            .ToList();
        var tiles = await GetTilesAsync(pointCoordinates.Select(TileUri).Distinct().ToList(), cancellationToken);

        return pointCoordinates
            .Select(coordinates => tiles[TileUri(coordinates)]?.ElevationAt(coordinates.PixelX, coordinates.PixelY))
            .ToList();
    }

    private async Task<Dictionary<Uri, TerrariumTile?>> GetTilesAsync(
        IReadOnlyList<Uri> tileUris, CancellationToken cancellationToken)
    {
        var tiles = await Task.WhenAll(tileUris.Select(tileUri => GetTileAsync(tileUri, cancellationToken)));
        return tileUris.Zip(tiles).ToDictionary(pair => pair.First, pair => pair.Second);
    }

    // Una tile assente sul server è un'area senza modello del terreno, non un errore.
    private async Task<TerrariumTile?> GetTileAsync(Uri tileUri, CancellationToken cancellationToken)
    {
        if (tileCache.TryGetValue(tileUri, out TerrariumTile? cachedTile) && cachedTile is not null)
        {
            return cachedTile;
        }

        using var response = await httpClient.GetAsync(tileUri, cancellationToken);
        if (response.StatusCode == HttpStatusCode.NotFound)
        {
            return null;
        }

        response.EnsureSuccessStatusCode();
        var tile = TerrariumTile.Decode(await response.Content.ReadAsByteArrayAsync(cancellationToken));
        // La cache ha un limite espresso in tile: ogni voce ne occupa una.
        tileCache.Set(tileUri, tile, new MemoryCacheEntryOptions { Size = 1 });
        return tile;
    }

    private Uri TileUri(TileCoordinates coordinates) =>
        new(options.Value.TileUrlTemplate
            .Replace("{z}", Format(options.Value.Zoom), StringComparison.Ordinal)
            .Replace("{x}", Format(coordinates.X), StringComparison.Ordinal)
            .Replace("{y}", Format(coordinates.Y), StringComparison.Ordinal));

    private static string Format(int tileIndex) => tileIndex.ToString(CultureInfo.InvariantCulture);
}
