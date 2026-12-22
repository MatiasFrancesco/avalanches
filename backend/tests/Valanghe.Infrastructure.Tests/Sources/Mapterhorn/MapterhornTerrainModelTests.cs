using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Options;
using Valanghe.Infrastructure.Sources.Mapterhorn;
using static Valanghe.Infrastructure.Tests.Sources.Mapterhorn.TestTiles;

namespace Valanghe.Infrastructure.Tests.Sources.Mapterhorn;

public sealed class MapterhornTerrainModelTests : IDisposable
{
    private static readonly TerrainOptions TerrainOptions = new()
    {
        TileUrlTemplate = UrlTemplate,
        Zoom = Zoom,
        CacheSizeTiles = 64,
    };

    private readonly FakeTileServer _tileServer = new();

    [Fact]
    public async Task GetElevationsAsync_ReturnsElevationOfEachPoint()
    {
        _tileServer.Serve(WesternTileUri, TerrariumImages.Uniform(2400, SizePixels));
        _tileServer.Serve(EasternTileUri, TerrariumImages.Uniform(1800, SizePixels));

        var elevations = await CreateModel().GetElevationsAsync(
            [PointInWesternTile, PointInEasternTile], TestContext.Current.CancellationToken);

        Assert.Equal([2400, 1800], elevations);
    }

    [Fact]
    public async Task GetElevationsAsync_DownloadsEachTileOnce()
    {
        _tileServer.Serve(WesternTileUri, TerrariumImages.Uniform(2400, SizePixels));

        await CreateModel().GetElevationsAsync(
            [PointInWesternTile, NearbyPointInWesternTile], TestContext.Current.CancellationToken);

        Assert.Equal([WesternTileUri], _tileServer.RequestedUris);
    }

    [Fact]
    public async Task GetElevationsAsync_ReusesCachedTiles()
    {
        _tileServer.Serve(WesternTileUri, TerrariumImages.Uniform(2400, SizePixels));
        var model = CreateModel();
        await model.GetElevationsAsync([PointInWesternTile], TestContext.Current.CancellationToken);
        _tileServer.ForgetRequests();

        var elevations = await model.GetElevationsAsync([NearbyPointInWesternTile], TestContext.Current.CancellationToken);

        Assert.Empty(_tileServer.RequestedUris);
        Assert.Equal([2400], elevations);
    }

    [Fact]
    public async Task GetElevationsAsync_ReturnsMissing_WhenTileIsNotFound()
    {
        _tileServer.Serve(WesternTileUri, TerrariumImages.Uniform(2400, SizePixels));

        var elevations = await CreateModel().GetElevationsAsync(
            [PointInWesternTile, PointInEasternTile], TestContext.Current.CancellationToken);

        Assert.Equal([2400, null], elevations);
    }

    [Fact]
    public async Task GetElevationsAsync_DownloadsTilesInParallel()
    {
        _tileServer.Serve(WesternTileUri, TerrariumImages.Uniform(2400, SizePixels));
        _tileServer.Serve(EasternTileUri, TerrariumImages.Uniform(1800, SizePixels));
        _tileServer.HoldResponsesUntilConcurrentRequestsReach(2);

        await CreateModel().GetElevationsAsync([PointInWesternTile, PointInEasternTile], TestContext.Current.CancellationToken);

        Assert.Equal(2, _tileServer.MaxConcurrentRequests);
    }

    [Fact]
    public void Attribution_CreditsMapterhornAndItsSources()
    {
        Assert.Equal("Dati del terreno: © Mapterhorn e fonti indicate", CreateModel().Attribution);
    }

    public void Dispose() => _tileServer.Dispose();

    private MapterhornTerrainModel CreateModel() =>
        new(new HttpClient(_tileServer), Options.Create(TerrainOptions), new MemoryCache(new MemoryCacheOptions()));
}
