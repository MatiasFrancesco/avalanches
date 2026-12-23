using Valanghe.Application.Regions;
using Valanghe.Domain.Regions;

namespace Valanghe.Application.Tests.Regions;

public class MicroRegionIngestionServiceTests
{
    private const string DataVersion = "v9.6.0";

    private readonly FakeMicroRegionSource _source = new();
    private readonly InMemoryMicroRegionRepository _repository = new();

    [Fact]
    public async Task EnsureLoadedAsync_FetchesAndSavesRegions_WhenRepositoryIsEmpty()
    {
        var tessa = GeometryOf("IT-32-BZ-01");
        _source.Regions = [tessa];

        await CreateService().EnsureLoadedAsync(TestContext.Current.CancellationToken);

        Assert.Equal([tessa], _repository.Regions);
    }

    [Fact]
    public async Task EnsureLoadedAsync_DoesNothing_WhenRegionsAreStored()
    {
        var stored = GeometryOf("IT-32-BZ-01");
        await _repository.SaveAllAsync([stored], TestContext.Current.CancellationToken);
        _source.Regions = [GeometryOf("IT-32-TN-01")];

        await CreateService().EnsureLoadedAsync(TestContext.Current.CancellationToken);

        Assert.Equal([stored], _repository.Regions);
    }

    private static MicroRegionGeometry GeometryOf(string regionId) =>
        new(MicroRegionId.Create(regionId), GeoJson: """{"type":"Polygon","coordinates":[]}""", DataVersion);

    private MicroRegionIngestionService CreateService() => new(_source, _repository);
}
