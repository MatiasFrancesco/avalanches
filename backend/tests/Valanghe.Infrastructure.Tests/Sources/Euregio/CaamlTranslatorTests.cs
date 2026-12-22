using System.Text.Json;
using Valanghe.Domain.Bulletins;
using Valanghe.Domain.Geography;
using Valanghe.Infrastructure.Sources.Euregio;

namespace Valanghe.Infrastructure.Tests.Sources.Euregio;

public class CaamlTranslatorTests
{
    private static readonly DateOnly ValidityDate = new(2026, 12, 23);

    [Fact]
    public void Translate_MapsValidityAndPublication()
    {
        var bulletin = CaamlTranslator.Translate(EuregioFixtures.Read("single-region.json"), ValidityDate);

        Assert.Equal(ValidityDate, bulletin.ValidityDate);
        Assert.Equal(new DateTimeOffset(2026, 12, 22, 16, 0, 0, TimeSpan.Zero), bulletin.ValidFrom);
        Assert.Equal(new DateTimeOffset(2026, 12, 23, 16, 0, 0, TimeSpan.Zero), bulletin.ValidUntil);
        Assert.Equal(new DateTimeOffset(2026, 12, 22, 16, 0, 0, TimeSpan.Zero), bulletin.PublishedAt);
        Assert.False(bulletin.IsUnscheduled);
    }

    [Fact]
    public void Translate_CreatesAForecastForEachRegionOfEachBulletin()
    {
        var bulletin = CaamlTranslator.Translate(EuregioFixtures.Read("two-bulletins.json"), ValidityDate);

        Assert.Equal(
            ["IT-32-BZ-01", "IT-32-BZ-02", "AT-07-01"],
            bulletin.Forecasts.Select(forecast => forecast.RegionId.Value));
    }

    [Fact]
    public void Translate_MapsDangerValuesToEawsLevels()
    {
        var bulletin = CaamlTranslator.Translate(EuregioFixtures.Read("danger-levels.json"), ValidityDate);

        Assert.Equal(
            [1, 2, 3, 4, 5],
            bulletin.Forecasts.Select(forecast => forecast.DangerLevelAt(elevation: 2000).Value));
    }

    [Theory]
    [InlineData(1500, 2)]
    [InlineData(2500, 3)]
    public void Translate_MapsNumericElevationBoundsOfDangerRatings(double elevation, int expectedLevel)
    {
        var forecast = CaamlTranslator.Translate(EuregioFixtures.Read("elevation-split.json"), ValidityDate).Forecasts.Single();

        Assert.Equal(expectedLevel, forecast.DangerLevelAt(elevation).Value);
    }

    [Fact]
    public void Translate_MapsAvalancheProblemWithTreelineBound()
    {
        var forecast = CaamlTranslator.Translate(EuregioFixtures.Read("elevation-split.json"), ValidityDate).Forecasts.Single();

        var problem = Assert.Single(forecast.Problems);
        Assert.Equal(AvalancheProblemType.PersistentWeakLayers, problem.Type);
        Assert.Equal(new ElevationBand(ElevationBound.Treeline, upper: null), problem.Elevation);
        Assert.Equal([Aspect.N, Aspect.NE, Aspect.E, Aspect.NW], Enum.GetValues<Aspect>().Where(problem.Aspects.Contains));
    }

    [Fact]
    public void Translate_MapsDayPeriods()
    {
        var forecast = CaamlTranslator.Translate(EuregioFixtures.Read("day-periods.json"), ValidityDate).Forecasts.Single();

        Assert.Equal([DayPeriod.Earlier, DayPeriod.Later], forecast.DangerRatings.Select(rating => rating.Period));
        Assert.Equal([DayPeriod.Earlier, DayPeriod.Later], forecast.Problems.Select(problem => problem.Period));
    }

    [Fact]
    public void Translate_UsesAllAspectsAndAllElevations_WhenMissing()
    {
        var forecast = CaamlTranslator.Translate(EuregioFixtures.Read("missing-aspects-and-elevation.json"), ValidityDate).Forecasts.Single();

        var problem = Assert.Single(forecast.Problems);
        Assert.Same(AspectSet.All, problem.Aspects);
        Assert.Equal(ElevationBand.All, problem.Elevation);
    }

    [Fact]
    public void Translate_IgnoresNonMainProblemTypes()
    {
        var forecast = CaamlTranslator.Translate(EuregioFixtures.Read("non-main-problem-types.json"), ValidityDate).Forecasts.Single();

        Assert.Equal([AvalancheProblemType.GlidingSnow], forecast.Problems.Select(problem => problem.Type));
    }

    [Fact]
    public void Translate_LeavesRegionUnrated_ForNoRating()
    {
        var forecast = CaamlTranslator.Translate(EuregioFixtures.Read("no-rating.json"), ValidityDate).Forecasts.Single();

        Assert.False(forecast.IsRatedAt(elevation: 2000));
    }

    [Theory]
    [InlineData("invalid-aspect.json")]
    [InlineData("invalid-danger.json")]
    [InlineData("invalid-period.json")]
    public void Translate_Throws_ForUnknownValues(string fixtureFileName)
    {
        var caamlJson = EuregioFixtures.Read(fixtureFileName);

        Assert.Throws<JsonException>(() => CaamlTranslator.Translate(caamlJson, ValidityDate));
    }
}
