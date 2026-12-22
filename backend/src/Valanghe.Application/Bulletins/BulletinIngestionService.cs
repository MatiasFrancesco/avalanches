using Microsoft.Extensions.Logging;

namespace Valanghe.Application.Bulletins;

public sealed partial class BulletinIngestionService
{
    private const string BulletinTimeZoneId = "Europe/Rome";

    private static readonly TimeZoneInfo BulletinTimeZone = TimeZoneInfo.FindSystemTimeZoneById(BulletinTimeZoneId);

    private readonly IBulletinSource _source;
    private readonly IBulletinRepository _repository;
    private readonly TimeProvider _timeProvider;
    private readonly ILogger<BulletinIngestionService> _logger;

    public BulletinIngestionService(
        IBulletinSource source,
        IBulletinRepository repository,
        TimeProvider timeProvider,
        ILogger<BulletinIngestionService> logger)
    {
        _source = source;
        _repository = repository;
        _timeProvider = timeProvider;
        _logger = logger;
    }

    public async Task IngestAsync(CancellationToken cancellationToken)
    {
        var today = TodayInBulletinTimeZone();
        foreach (var validityDate in new[] { today, today.AddDays(1) })
        {
            await IngestBulletinAsync(validityDate, cancellationToken);
        }
    }

    private async Task IngestBulletinAsync(DateOnly validityDate, CancellationToken cancellationToken)
    {
        BulletinFetchResult fetchResult;
        try
        {
            fetchResult = await _source.FetchAsync(validityDate, cancellationToken);
        }
        catch (BulletinSourceUnavailableException exception)
        {
            LogSourceUnavailable(validityDate, exception);
            return;
        }

        if (fetchResult is not BulletinFetchResult.Published published)
        {
            return;
        }

        var stored = await _repository.FindAsync(validityDate, cancellationToken);
        if (stored is null || published.Bulletin.Supersedes(stored))
        {
            await _repository.SaveAsync(published.Bulletin, cancellationToken);
        }
    }

    private DateOnly TodayInBulletinTimeZone() =>
        DateOnly.FromDateTime(TimeZoneInfo.ConvertTime(_timeProvider.GetUtcNow(), BulletinTimeZone).DateTime);

    [LoggerMessage(Level = LogLevel.Error, Message = "Bollettino del {ValidityDate} non acquisito: fonte non disponibile.")]
    private partial void LogSourceUnavailable(DateOnly validityDate, Exception exception);
}
