using System.Diagnostics.CodeAnalysis;
using Valanghe.Domain.Regions;

namespace Valanghe.Domain.Bulletins;

public sealed class Bulletin
{
    public Bulletin(
        BulletinSource source,
        DateOnly validityDate,
        DateTimeOffset validFrom,
        DateTimeOffset validUntil,
        DateTimeOffset publishedAt,
        bool isUnscheduled,
        IReadOnlyList<RegionForecast> forecasts)
    {
        if (validFrom >= validUntil)
        {
            throw new ArgumentException("L'inizio della validità deve precedere la fine.", nameof(validFrom));
        }

        if (publishedAt > validUntil)
        {
            throw new ArgumentException("Un bollettino non può essere pubblicato dopo la fine della validità.", nameof(publishedAt));
        }

        if (forecasts.Count == 0 || forecasts.DistinctBy(forecast => forecast.RegionId).Count() != forecasts.Count)
        {
            throw new ArgumentException("Servono previsioni per micro-regioni distinte, almeno una.", nameof(forecasts));
        }

        Source = source;
        ValidityDate = validityDate;
        ValidFrom = validFrom;
        ValidUntil = validUntil;
        PublishedAt = publishedAt;
        IsUnscheduled = isUnscheduled;
        Forecasts = forecasts;
    }

    public BulletinSource Source { get; }

    public DateOnly ValidityDate { get; }

    public DateTimeOffset ValidFrom { get; }

    public DateTimeOffset ValidUntil { get; }

    public DateTimeOffset PublishedAt { get; }

    public bool IsUnscheduled { get; }

    public IReadOnlyList<RegionForecast> Forecasts { get; }

    public bool IsExpiredAt(DateTimeOffset instant) => instant >= ValidUntil;

    public bool Supersedes(Bulletin other) => ValidityDate == other.ValidityDate && PublishedAt > other.PublishedAt;

    public bool TryGetForecast(MicroRegionId regionId, [NotNullWhen(true)] out RegionForecast? forecast)
    {
        forecast = Forecasts.FirstOrDefault(candidate => candidate.RegionId == regionId);
        return forecast is not null;
    }
}
