using System.Collections.Frozen;
using System.Text.Json;
using System.Text.Json.Serialization;
using Valanghe.Domain.Bulletins;

namespace Valanghe.Infrastructure.Persistence;

public sealed class BulletinRecord
{
    private static readonly JsonSerializerOptions ForecastsJsonOptions = new(JsonSerializerDefaults.Web)
    {
        Converters = { new JsonStringEnumConverter() },
    };

    private static readonly FrozenDictionary<string, BulletinSource> KnownSources =
        new[] { BulletinSource.Euregio }.ToFrozenDictionary(source => source.Name);

    public Guid Id { get; init; }

    public required string SourceName { get; init; }

    public DateOnly ValidityDate { get; init; }

    public DateTimeOffset ValidFrom { get; init; }

    public DateTimeOffset ValidUntil { get; init; }

    public DateTimeOffset PublishedAt { get; init; }

    public bool IsUnscheduled { get; init; }

    public required string Forecasts { get; init; }

    public static BulletinRecord FromDomain(Bulletin bulletin) =>
        new()
        {
            Id = Guid.CreateVersion7(),
            SourceName = bulletin.Source.Name,
            ValidityDate = bulletin.ValidityDate,
            ValidFrom = bulletin.ValidFrom,
            ValidUntil = bulletin.ValidUntil,
            PublishedAt = bulletin.PublishedAt,
            IsUnscheduled = bulletin.IsUnscheduled,
            Forecasts = JsonSerializer.Serialize(bulletin.Forecasts.Select(ForecastData.FromDomain), ForecastsJsonOptions),
        };

    public Bulletin ToDomain() =>
        new(
            KnownSources[SourceName],
            ValidityDate,
            ValidFrom,
            ValidUntil,
            PublishedAt,
            IsUnscheduled,
            [.. JsonSerializer.Deserialize<List<ForecastData>>(Forecasts, ForecastsJsonOptions)!.Select(forecast => forecast.ToDomain())]);
}
