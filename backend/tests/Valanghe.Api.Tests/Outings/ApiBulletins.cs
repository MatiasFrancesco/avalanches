using Valanghe.Domain.Bulletins;
using Valanghe.Domain.Geography;
using Valanghe.Domain.Regions;

namespace Valanghe.Api.Tests.Outings;

internal static class ApiBulletins
{
    private const int ValidityEndHourUtc = 16;
    private const int WindSlabLowerLimitMeters = 2200;

    public static MicroRegionId Tessa { get; } = MicroRegionId.Create("IT-32-BZ-01");

    // Grado 3 a tutte le quote; neve ventata sopra i 2200 m su N, NE, E. Valido fino alle 16:00 UTC del giorno.
    public static Bulletin WindSlabAbove2200(DateOnly validityDate)
    {
        var validUntil = new DateTimeOffset(validityDate, new TimeOnly(ValidityEndHourUtc, 0), TimeSpan.Zero);
        var windSlab = new AvalancheProblem(
            AvalancheProblemType.WindSlab,
            new AspectSet([Aspect.N, Aspect.NE, Aspect.E]),
            new ElevationBand(ElevationBound.Meters(WindSlabLowerLimitMeters), upper: null),
            DayPeriod.AllDay);
        var forecast = new RegionForecast(
            Tessa,
            "Gruppo di Tessa",
            [new DangerRating(new DangerLevel(3), ElevationBand.All, DayPeriod.AllDay)],
            [windSlab]);

        return new Bulletin(
            BulletinSource.Euregio,
            validityDate,
            validFrom: validUntil.AddDays(-1),
            validUntil,
            publishedAt: validUntil.AddDays(-1),
            isUnscheduled: false,
            [forecast]);
    }
}
