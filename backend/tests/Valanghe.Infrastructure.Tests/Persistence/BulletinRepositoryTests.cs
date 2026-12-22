using Microsoft.EntityFrameworkCore;
using Valanghe.Domain.Bulletins;
using Valanghe.Domain.Geography;
using Valanghe.Domain.Regions;
using Valanghe.Infrastructure.Persistence;
using Valanghe.Infrastructure.Repositories;

namespace Valanghe.Infrastructure.Tests.Persistence;

[Collection(PostgresContainerFixture.CollectionName)]
public sealed class BulletinRepositoryTests(PostgresContainerFixture postgres) : IAsyncLifetime
{
    private static readonly DateOnly ValidityDate = new(2026, 12, 23);
    private static readonly DateTimeOffset ValidFrom = new(2026, 12, 22, 16, 0, 0, TimeSpan.Zero);
    private static readonly DateTimeOffset ValidUntil = new(2026, 12, 23, 16, 0, 0, TimeSpan.Zero);

    private IsolatedDatabase _database = null!;

    private IDbContextFactory<ValangheDbContext> _contextFactory = null!;

    public async ValueTask InitializeAsync()
    {
        _database = await IsolatedDatabase.CreateAsync(postgres);
        _contextFactory = _database.ContextFactory;
    }

    public ValueTask DisposeAsync() => _database.DisposeAsync();

    [Fact]
    public async Task SaveAsync_ThenFindAsync_RoundTripsTheWholeAggregate()
    {
        var bulletin = BulletinWithEveryKindOfData();

        await new BulletinRepository(_contextFactory).SaveAsync(bulletin, TestContext.Current.CancellationToken);
        var stored = await new BulletinRepository(_contextFactory).FindAsync(ValidityDate, TestContext.Current.CancellationToken);

        Assert.NotNull(stored);
        Assert.Same(BulletinSource.Euregio, stored.Source);
        Assert.Equal(["Gruppo di Tessa", "Brenta settentrionale"], stored.Forecasts.Select(forecast => forecast.RegionName));
        Assert.Equivalent(bulletin, stored, strict: true);
    }

    [Fact]
    public async Task SaveAsync_ReplacesBulletinWithSameSourceAndDate()
    {
        var repository = new BulletinRepository(_contextFactory);
        var morningUpdate = BulletinWithEveryKindOfData(publishedAt: ValidFrom.AddHours(15));
        await repository.SaveAsync(BulletinWithEveryKindOfData(), TestContext.Current.CancellationToken);

        await repository.SaveAsync(morningUpdate, TestContext.Current.CancellationToken);

        var stored = await repository.FindAsync(ValidityDate, TestContext.Current.CancellationToken);
        Assert.Equal(morningUpdate.PublishedAt, stored?.PublishedAt);
    }

    private static Bulletin BulletinWithEveryKindOfData(DateTimeOffset? publishedAt = null) =>
        new(
            BulletinSource.Euregio,
            ValidityDate,
            ValidFrom,
            ValidUntil,
            publishedAt ?? ValidFrom.AddHours(1),
            isUnscheduled: true,
            forecasts:
            [
                new RegionForecast(
                    MicroRegionId.Create("IT-32-BZ-01"),
                    "Gruppo di Tessa",
                    dangerRatings:
                    [
                        new DangerRating(new DangerLevel(2), new ElevationBand(lower: null, ElevationBound.Treeline), DayPeriod.AllDay),
                        new DangerRating(new DangerLevel(3), new ElevationBand(ElevationBound.Treeline, upper: null), DayPeriod.AllDay),
                    ],
                    problems:
                    [
                        new AvalancheProblem(
                            AvalancheProblemType.WindSlab,
                            new AspectSet([Aspect.N, Aspect.NE]),
                            new ElevationBand(ElevationBound.Meters(2200), upper: null),
                            DayPeriod.AllDay),
                    ]),
                new RegionForecast(
                    MicroRegionId.Create("IT-32-TN-01"),
                    "Brenta settentrionale",
                    dangerRatings:
                    [
                        new DangerRating(new DangerLevel(2), ElevationBand.All, DayPeriod.Earlier),
                        new DangerRating(new DangerLevel(3), ElevationBand.All, DayPeriod.Later),
                    ],
                    problems:
                    [
                        new AvalancheProblem(AvalancheProblemType.WetSnow, AspectSet.All, ElevationBand.All, DayPeriod.Later),
                    ]),
            ]);
}
