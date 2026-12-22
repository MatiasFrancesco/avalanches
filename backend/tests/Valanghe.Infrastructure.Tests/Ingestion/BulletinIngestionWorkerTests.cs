using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;
using Microsoft.Extensions.Time.Testing;
using Valanghe.Application.Bulletins;
using Valanghe.Application.Regions;
using Valanghe.Infrastructure.Ingestion;
using Valanghe.Infrastructure.Tests.Sources.EawsRegions;

namespace Valanghe.Infrastructure.Tests.Ingestion;

public sealed class BulletinIngestionWorkerTests : IAsyncDisposable
{
    private static readonly TimeSpan WaitTimeout = TimeSpan.FromSeconds(5);

    private readonly FakeTimeProvider _timeProvider = new(new DateTimeOffset(2026, 12, 22, 12, 0, 0, TimeSpan.Zero));
    private readonly CountingBulletinSource _bulletinSource = new();
    private readonly CountingMicroRegionRepository _regionRepository = new();
    private readonly BulletinIngestionWorker _worker;

    public BulletinIngestionWorkerTests()
    {
        _worker = new BulletinIngestionWorker(
            new MicroRegionIngestionService(new StubMicroRegionSource(), _regionRepository),
            new BulletinIngestionService(
                _bulletinSource,
                new EmptyBulletinRepository(),
                _timeProvider,
                NullLogger<BulletinIngestionService>.Instance),
            Options.Create(new IngestionOptions { Interval = TimeSpan.FromMinutes(15) }),
            _timeProvider,
            NullLogger<BulletinIngestionWorker>.Instance);
    }

    [Fact]
    public async Task ExecuteAsync_LoadsRegionsAndIngestsAtStart()
    {
        await _worker.StartAsync(TestContext.Current.CancellationToken);

        await WaitUntilAsync(() => _bulletinSource.FetchCalls == 2);
        Assert.True(await _regionRepository.AnyAsync(TestContext.Current.CancellationToken));
    }

    [Fact]
    public async Task ExecuteAsync_IngestsAgainAfterInterval()
    {
        await _worker.StartAsync(TestContext.Current.CancellationToken);
        await WaitUntilAsync(() => _bulletinSource.FetchCalls == 2);

        _timeProvider.Advance(TimeSpan.FromMinutes(15));

        await WaitUntilAsync(() => _bulletinSource.FetchCalls == 4);
    }

    [Fact]
    public async Task ExecuteAsync_KeepsRunning_WhenAnIngestionFails()
    {
        _bulletinSource.FailNextFetch();
        await _worker.StartAsync(TestContext.Current.CancellationToken);
        await WaitUntilAsync(() => _bulletinSource.FetchCalls == 1);

        _timeProvider.Advance(TimeSpan.FromMinutes(15));

        await WaitUntilAsync(() => _bulletinSource.FetchCalls == 3);
    }

    public async ValueTask DisposeAsync()
    {
        await _worker.StopAsync(CancellationToken.None);
        _worker.Dispose();
    }

    private static async Task WaitUntilAsync(Func<bool> condition)
    {
        using var timeout = new CancellationTokenSource(WaitTimeout);
        while (!condition())
            await Task.Delay(TimeSpan.FromMilliseconds(10), timeout.Token);
    }
}
