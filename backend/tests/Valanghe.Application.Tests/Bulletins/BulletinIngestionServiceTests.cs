using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Time.Testing;
using Valanghe.Application.Bulletins;

namespace Valanghe.Application.Tests.Bulletins;

public class BulletinIngestionServiceTests
{
    private static readonly DateOnly RomeToday = new(2026, 12, 23);
    private static readonly DateOnly RomeTomorrow = RomeToday.AddDays(1);

    // 23:30 UTC del 22 dicembre è già il 23 dicembre a Roma: il test verifica il fuso orario.
    private readonly FakeTimeProvider _timeProvider = new(new DateTimeOffset(2026, 12, 22, 23, 30, 0, TimeSpan.Zero));
    private readonly FakeBulletinSource _source = new();
    private readonly InMemoryBulletinRepository _repository = new();
    private readonly RecordingLogger<BulletinIngestionService> _logger = new();

    [Fact]
    public async Task IngestAsync_SavesNewBulletinsForTodayAndTomorrow()
    {
        _source.Publish(BulletinSamples.For(RomeToday));
        _source.Publish(BulletinSamples.For(RomeTomorrow));

        await CreateService().IngestAsync(TestContext.Current.CancellationToken);

        Assert.Equal([RomeToday, RomeTomorrow], _repository.Bulletins.Select(bulletin => bulletin.ValidityDate));
    }

    [Fact]
    public async Task IngestAsync_KeepsBulletin_WhenFetchedOneIsNotNewer()
    {
        var stored = BulletinSamples.For(RomeToday);
        await _repository.SaveAsync(stored, TestContext.Current.CancellationToken);
        _source.Publish(BulletinSamples.For(RomeToday));

        await CreateService().IngestAsync(TestContext.Current.CancellationToken);

        Assert.Same(stored, Assert.Single(_repository.Bulletins));
    }

    [Fact]
    public async Task IngestAsync_ReplacesBulletin_WhenNewOneSupersedesIt()
    {
        await _repository.SaveAsync(BulletinSamples.For(RomeToday), TestContext.Current.CancellationToken);
        var update = BulletinSamples.For(RomeToday, publicationDelay: TimeSpan.FromHours(2));
        _source.Publish(update);

        await CreateService().IngestAsync(TestContext.Current.CancellationToken);

        Assert.Same(update, Assert.Single(_repository.Bulletins));
    }

    [Fact]
    public async Task IngestAsync_KeepsExistingBulletin_WhenSourceIsUnavailable()
    {
        var stored = BulletinSamples.For(RomeToday);
        await _repository.SaveAsync(stored, TestContext.Current.CancellationToken);
        _source.MakeUnavailable();

        await CreateService().IngestAsync(TestContext.Current.CancellationToken);

        Assert.Same(stored, Assert.Single(_repository.Bulletins));
        Assert.Contains(_logger.Entries, entry => entry.Level == LogLevel.Error);
    }

    [Fact]
    public async Task IngestAsync_DoesNothing_WhenBulletinIsNotPublished()
    {
        await CreateService().IngestAsync(TestContext.Current.CancellationToken);

        Assert.Empty(_repository.Bulletins);
    }

    private BulletinIngestionService CreateService() => new(_source, _repository, _timeProvider, _logger);
}
