using Valanghe.Application.Regions;
using Valanghe.Domain.Geography;
using Valanghe.Domain.Regions;
using Valanghe.Infrastructure.Sources.EawsRegions;

namespace Valanghe.Infrastructure.Tests.Sources.EawsRegions;

public class MicroRegionLocatorTests
{
    private static readonly MicroRegionGeometry Tessa = Square("IT-32-BZ-01", west: 11.0, south: 46.7);
    private static readonly MicroRegionGeometry VenosteOccidentali = Square("IT-32-BZ-02", west: 11.1, south: 46.7);

    [Fact]
    public async Task LocateAsync_ReturnsRegionContainingPoint()
    {
        var locator = new MicroRegionLocator(new CountingMicroRegionRepository(Tessa, VenosteOccidentali));

        var lookup = await locator.LocateAsync(new GeoPoint(latitude: 46.75, longitude: 11.15), TestContext.Current.CancellationToken);

        var found = Assert.IsType<MicroRegionLookup.Found>(lookup);
        Assert.Equal(MicroRegionId.Create("IT-32-BZ-02"), found.RegionId);
    }

    [Fact]
    public async Task LocateAsync_ReturnsOutsideCoverage_OutsideAllRegions()
    {
        var locator = new MicroRegionLocator(new CountingMicroRegionRepository(Tessa, VenosteOccidentali));

        var lookup = await locator.LocateAsync(new GeoPoint(latitude: 45.0, longitude: 9.0), TestContext.Current.CancellationToken);

        Assert.IsType<MicroRegionLookup.OutsideCoverage>(lookup);
    }

    [Fact]
    public async Task LocateAsync_LoadsRegionsFromRepositoryOnce()
    {
        var repository = new CountingMicroRegionRepository(Tessa, VenosteOccidentali);
        var locator = new MicroRegionLocator(repository);

        await locator.LocateAsync(new GeoPoint(latitude: 46.75, longitude: 11.05), TestContext.Current.CancellationToken);
        await locator.LocateAsync(new GeoPoint(latitude: 46.75, longitude: 11.15), TestContext.Current.CancellationToken);

        Assert.Equal(1, repository.GetAllCalls);
    }

    [Fact]
    public async Task LocateAsync_LoadsAgain_WhenRegionsWereNotStoredYet()
    {
        var repository = new CountingMicroRegionRepository();
        var locator = new MicroRegionLocator(repository);
        await locator.LocateAsync(new GeoPoint(latitude: 46.75, longitude: 11.05), TestContext.Current.CancellationToken);

        await repository.SaveAllAsync([Tessa], TestContext.Current.CancellationToken);
        var lookup = await locator.LocateAsync(new GeoPoint(latitude: 46.75, longitude: 11.05), TestContext.Current.CancellationToken);

        Assert.IsType<MicroRegionLookup.Found>(lookup);
    }

    private static MicroRegionGeometry Square(string regionId, double west, double south)
    {
        var east = west + 0.1;
        var north = south + 0.1;
        var geoJson = $$"""
            {"type":"Polygon","coordinates":[[[{{west}},{{south}}],[{{east}},{{south}}],[{{east}},{{north}}],[{{west}},{{north}}],[{{west}},{{south}}]]]}
            """;
        return new MicroRegionGeometry(MicroRegionId.Create(regionId), geoJson, "v9.6.0");
    }
}
