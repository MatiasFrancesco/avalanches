using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Valanghe.Application.Bulletins;
using Valanghe.Application.Regions;

namespace Valanghe.Infrastructure.Ingestion;

public sealed partial class BulletinIngestionWorker(
    MicroRegionIngestionService regionIngestion,
    BulletinIngestionService bulletinIngestion,
    IOptions<IngestionOptions> options,
    TimeProvider timeProvider,
    ILogger<BulletinIngestionWorker> logger) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        using var timer = new PeriodicTimer(options.Value.Interval, timeProvider);
        do
        {
            await RunIngestionRoundAsync(stoppingToken);
        }
        while (await timer.WaitForNextTickAsync(stoppingToken));
    }

    // Un giro fallito non deve fermare il servizio: i dati salvati restano e si riprova al giro successivo.
    private async Task RunIngestionRoundAsync(CancellationToken stoppingToken)
    {
        try
        {
            await regionIngestion.EnsureLoadedAsync(stoppingToken);
            await bulletinIngestion.IngestAsync(stoppingToken);
        }
        catch (Exception exception) when (exception is not OperationCanceledException)
        {
            LogIngestionRoundFailed(exception);
        }
    }

    [LoggerMessage(Level = LogLevel.Error, Message = "Giro di acquisizione fallito: si riprova al prossimo intervallo.")]
    private partial void LogIngestionRoundFailed(Exception exception);
}
