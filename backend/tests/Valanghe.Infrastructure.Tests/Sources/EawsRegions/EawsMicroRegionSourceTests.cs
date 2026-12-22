using System.Net;
using Microsoft.Extensions.Options;
using Microsoft.Extensions.Time.Testing;
using Valanghe.Infrastructure.Sources.EawsRegions;

namespace Valanghe.Infrastructure.Tests.Sources.EawsRegions;

public class EawsMicroRegionSourceTests
{
    private static readonly EawsRegionsOptions EawsRegionsOptions = new()
    {
        BaseUrl = new Uri("https://gitlab.example.test/eaws-regions/v9.6.0/micro-regions/"),
        DataVersion = "v9.6.0",
        RegionPrefixes = ["AT-07", "IT-32-BZ"],
    };

    private readonly FakeTimeProvider _timeProvider = new(new DateTimeOffset(2026, 12, 22, 12, 0, 0, TimeSpan.Zero));

    [Fact]
    public async Task FetchAsync_RequestsOneFilePerConfiguredPrefix()
    {
        var handler = new StubHttpMessageHandler(HttpStatusCode.OK, MicroRegionsFixture());

        await SourceUsing(handler).FetchAsync(TestContext.Current.CancellationToken);

        Assert.Equal(
            [
                new Uri("https://gitlab.example.test/eaws-regions/v9.6.0/micro-regions/AT-07_micro-regions.geojson.json"),
                new Uri("https://gitlab.example.test/eaws-regions/v9.6.0/micro-regions/IT-32-BZ_micro-regions.geojson.json"),
            ],
            handler.RequestedUris);
    }

    [Fact]
    public async Task FetchAsync_ReturnsRegionsWithDataVersion()
    {
        var handler = new StubHttpMessageHandler(HttpStatusCode.OK, MicroRegionsFixture());

        var regions = await SourceUsing(handler, regionPrefixes: ["IT-32-BZ"]).FetchAsync(TestContext.Current.CancellationToken);

        Assert.Contains(regions, region => region.RegionId.Value == "IT-32-BZ-01");
        Assert.All(regions, region => Assert.Equal("v9.6.0", region.DataVersion));
    }

    [Fact]
    public async Task FetchAsync_SkipsPolygonsNotInForce()
    {
        var handler = new StubHttpMessageHandler(HttpStatusCode.OK, MicroRegionsFixture());

        var regions = await SourceUsing(handler, regionPrefixes: ["IT-32-BZ"]).FetchAsync(TestContext.Current.CancellationToken);

        Assert.Equal(["IT-32-BZ-01", "IT-32-BZ-02"], regions.Select(region => region.RegionId.Value));
        Assert.Contains("11.2", Assert.Single(regions, region => region.RegionId.Value == "IT-32-BZ-02").GeoJson);
    }

    [Fact]
    public async Task FetchAsync_Throws_OnServerError()
    {
        var source = SourceUsing(new StubHttpMessageHandler(HttpStatusCode.InternalServerError));

        await Assert.ThrowsAsync<HttpRequestException>(() => source.FetchAsync(TestContext.Current.CancellationToken));
    }

    private EawsMicroRegionSource SourceUsing(HttpMessageHandler handler, IReadOnlyList<string>? regionPrefixes = null)
    {
        var options = new EawsRegionsOptions
        {
            BaseUrl = EawsRegionsOptions.BaseUrl,
            DataVersion = EawsRegionsOptions.DataVersion,
            RegionPrefixes = regionPrefixes ?? EawsRegionsOptions.RegionPrefixes,
        };
        return new(new HttpClient(handler), Options.Create(options), _timeProvider);
    }

    private static string MicroRegionsFixture() =>
        File.ReadAllText(Path.Combine(AppContext.BaseDirectory, "Fixtures", "EawsRegions", "micro-regions.geojson.json"));
}
