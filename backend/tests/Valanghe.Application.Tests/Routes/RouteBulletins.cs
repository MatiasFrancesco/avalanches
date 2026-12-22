using Valanghe.Domain.Bulletins;
using Valanghe.Domain.Geography;
using Valanghe.Domain.Regions;

namespace Valanghe.Application.Tests.Routes;

internal static class RouteBulletins
{
    private const int ValidityEndHourUtc = 16;
    private const int WindSlabLowerLimitMeters = 2200;
    private static readonly TimeSpan PublicationBeforeValidityEnd = TimeSpan.FromHours(24);
    private static readonly ElevationBand Above2200 = new(ElevationBound.Meters(WindSlabLowerLimitMeters), upper: null);

    public static MicroRegionId Tessa { get; } = MicroRegionId.Create("IT-32-BZ-01");

    public static MicroRegionId Stubai { get; } = MicroRegionId.Create("AT-07-04");

    public static Bulletin WindSlabOnNorthernAspectsAbove2200(DateOnly validityDate) =>
        BulletinWith(validityDate, [WindSlabForecast(Tessa, "Gruppo di Tessa", ElevationBand.All)]);

    public static Bulletin WindSlabRatedOnlyAbove2200(DateOnly validityDate) =>
        BulletinWith(validityDate, [WindSlabForecast(Tessa, "Gruppo di Tessa", Above2200)]);

    public static Bulletin WindSlabInTessaAndInATyroleanRegion(DateOnly validityDate) =>
        BulletinWith(
            validityDate,
            [
                WindSlabForecast(Tessa, "Gruppo di Tessa", ElevationBand.All),
                WindSlabForecast(Stubai, "Alpi dello Stubai", ElevationBand.All),
            ]);

    private static RegionForecast WindSlabForecast(MicroRegionId regionId, string regionName, ElevationBand ratedElevation)
    {
        var windSlab = new AvalancheProblem(
            AvalancheProblemType.WindSlab,
            new AspectSet([Aspect.N, Aspect.NE, Aspect.E]),
            Above2200,
            DayPeriod.AllDay);

        return new RegionForecast(
            regionId,
            regionName,
            [new DangerRating(new DangerLevel(3), ratedElevation, DayPeriod.AllDay)],
            [windSlab]);
    }

    private static Bulletin BulletinWith(DateOnly validityDate, IReadOnlyList<RegionForecast> forecasts)
    {
        var validUntil = new DateTimeOffset(validityDate, new TimeOnly(ValidityEndHourUtc, 0), TimeSpan.Zero);
        return new Bulletin(
            BulletinSource.Euregio,
            validityDate,
            validFrom: validUntil.AddDays(-1),
            validUntil,
            publishedAt: validUntil - PublicationBeforeValidityEnd,
            isUnscheduled: false,
            forecasts);
    }
}
