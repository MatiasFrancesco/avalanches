using Valanghe.Domain.Bulletins;
using Valanghe.Domain.Geography;
using Valanghe.Domain.Regions;

namespace Valanghe.Infrastructure.Persistence;

// Forma JSON della colonna bulletins.forecasts: il Domain non conosce la persistenza.
internal sealed record ForecastData(
    string RegionId,
    string RegionName,
    IReadOnlyList<DangerRatingData> DangerRatings,
    IReadOnlyList<AvalancheProblemData> Problems)
{
    public static ForecastData FromDomain(RegionForecast forecast) =>
        new(
            forecast.RegionId.Value,
            forecast.RegionName,
            [.. forecast.DangerRatings.Select(DangerRatingData.FromDomain)],
            [.. forecast.Problems.Select(AvalancheProblemData.FromDomain)]);

    public RegionForecast ToDomain() =>
        new(
            MicroRegionId.Create(RegionId),
            RegionName,
            [.. DangerRatings.Select(rating => rating.ToDomain())],
            [.. Problems.Select(problem => problem.ToDomain())]);
}

internal sealed record DangerRatingData(int Level, ElevationBandData Elevation, DayPeriod Period)
{
    public static DangerRatingData FromDomain(DangerRating rating) =>
        new(rating.Level.Value, ElevationBandData.FromDomain(rating.Elevation), rating.Period);

    public DangerRating ToDomain() => new(new DangerLevel(Level), Elevation.ToDomain(), Period);
}

internal sealed record AvalancheProblemData(
    AvalancheProblemType Type,
    IReadOnlyList<Aspect> Aspects,
    ElevationBandData Elevation,
    DayPeriod Period)
{
    public static AvalancheProblemData FromDomain(AvalancheProblem problem) =>
        new(problem.Type, [.. problem.Aspects.Aspects.Order()], ElevationBandData.FromDomain(problem.Elevation), problem.Period);

    public AvalancheProblem ToDomain() => new(Type, new AspectSet(Aspects), Elevation.ToDomain(), Period);
}

internal sealed record ElevationBandData(ElevationBoundData? Lower, ElevationBoundData? Upper)
{
    public static ElevationBandData FromDomain(ElevationBand band) =>
        new(ElevationBoundData.FromDomain(band.Lower), ElevationBoundData.FromDomain(band.Upper));

    public ElevationBand ToDomain() => new(Lower?.ToDomain(), Upper?.ToDomain());
}

// Meters assente indica il limite del bosco.
internal sealed record ElevationBoundData(int? Meters)
{
    public static ElevationBoundData? FromDomain(ElevationBound? bound) =>
        bound is null ? null : new ElevationBoundData(bound.FixedMeters);

    public ElevationBound ToDomain() => Meters is { } meters ? ElevationBound.Meters(meters) : ElevationBound.Treeline;
}
