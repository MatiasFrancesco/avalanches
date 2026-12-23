using Valanghe.Application.Regions;
using Valanghe.Domain.Regions;
using Valanghe.Infrastructure.Repositories;

namespace Valanghe.Infrastructure.Tests.Persistence;

[Collection(PostgresContainerFixture.CollectionName)]
public sealed class MicroRegionRepositoryTests(PostgresContainerFixture postgres) : IAsyncLifetime
{
    private static readonly MicroRegionGeometry Tessa = new(
        MicroRegionId.Create("IT-32-BZ-01"),
        """{"type":"Polygon","coordinates":[[[11.0,46.7],[11.1,46.7],[11.1,46.8],[11.0,46.7]]]}""",
        "v9.6.0");

    private IsolatedDatabase _database = null!;

    public async ValueTask InitializeAsync() => _database = await IsolatedDatabase.CreateAsync(postgres);

    public ValueTask DisposeAsync() => _database.DisposeAsync();

    [Fact]
    public async Task SaveAllAsync_ThenGetAllAsync_RoundTripsGeometries()
    {
        await new MicroRegionRepository(_database.ContextFactory).SaveAllAsync([Tessa], TestContext.Current.CancellationToken);

        var stored = await new MicroRegionRepository(_database.ContextFactory).GetAllAsync(TestContext.Current.CancellationToken);

        Assert.Equal([Tessa], stored);
    }

    [Fact]
    public async Task AnyAsync_IsFalse_ForEmptyTable()
    {
        var hasRegions = await new MicroRegionRepository(_database.ContextFactory).AnyAsync(TestContext.Current.CancellationToken);

        Assert.False(hasRegions);
    }
}
