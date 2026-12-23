using Valanghe.Domain.Bulletins;
using Valanghe.Domain.Regions;

namespace Valanghe.Application.Tests.Bulletins;

internal static class BulletinSamples
{
    private static readonly TimeSpan PublicationBeforeValidityEnd = TimeSpan.FromHours(20);

    public static Bulletin For(DateOnly validityDate) =>
        For(validityDate, publicationDelay: TimeSpan.Zero);

    public static Bulletin For(DateOnly validityDate, TimeSpan publicationDelay)
    {
        var validUntil = new DateTimeOffset(validityDate, new TimeOnly(16, 0), TimeSpan.Zero);
        return new Bulletin(
            BulletinSource.Euregio,
            validityDate,
            validFrom: validUntil.AddDays(-1),
            validUntil,
            publishedAt: validUntil - PublicationBeforeValidityEnd + publicationDelay,
            isUnscheduled: false,
            forecasts: [new RegionForecast(MicroRegionId.Create("IT-32-BZ-01"), "Gruppo di Tessa", dangerRatings: [], problems: [])]);
    }
}
