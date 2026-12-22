using Valanghe.Domain.Bulletins;
using Valanghe.Domain.Geography;
using Valanghe.Domain.Regions;
using Valanghe.Domain.Tests.Geography;

namespace Valanghe.Domain.Tests.Bulletins;

public class RegionForecastTests
{
    private static readonly MicroRegionId Region = MicroRegionId.Create("IT-32-BZ-01");

    [Theory]
    [InlineData(0)]
    [InlineData(101)]
    public void Constructor_Throws_WhenRegionNameIsEmptyOrTooLong(int nameLength)
    {
        var regionName = new string('a', nameLength);

        Assert.Throws<ArgumentException>(() => new RegionForecast(Region, regionName, dangerRatings: [], problems: []));
    }

    [Fact]
    public void IsRatedAt_IsFalse_WithoutDangerRatings()
    {
        var unrated = Forecast(dangerRatings: [], problems: []);

        Assert.False(unrated.IsRatedAt(elevation: 2000));
    }

    [Fact]
    public void IsRatedAt_IsFalse_WhenNoRatingCoversElevation()
    {
        var ratedOnlyAbove2200 = Forecast(dangerRatings: [Rating(3, Above(2200))], problems: []);

        Assert.False(ratedOnlyAbove2200.IsRatedAt(elevation: 1500));
    }

    [Theory]
    [InlineData(1500, 2)]
    [InlineData(2500, 3)]
    public void DangerLevelAt_ReturnsRatingWhoseBandContainsElevation(double elevation, int expectedLevel)
    {
        var forecast = Forecast(dangerRatings: [Rating(2, Below(1800)), Rating(3, Above(1800))], problems: []);

        Assert.Equal(new DangerLevel(expectedLevel), forecast.DangerLevelAt(elevation));
    }

    [Fact]
    public void DangerLevelAt_ReturnsHighestAcrossDayPeriods()
    {
        var forecast = Forecast(
            dangerRatings: [Rating(2, ElevationBand.All, DayPeriod.Earlier), Rating(3, ElevationBand.All, DayPeriod.Later)],
            problems: []);

        Assert.Equal(new DangerLevel(3), forecast.DangerLevelAt(elevation: 2000));
    }

    [Fact]
    public void DangerLevelAt_ReturnsHighest_InTreelineOverlap()
    {
        var forecast = Forecast(
            dangerRatings:
            [
                Rating(2, new ElevationBand(lower: null, ElevationBound.Treeline)),
                Rating(3, new ElevationBand(ElevationBound.Treeline, upper: null)),
            ],
            problems: []);

        Assert.Equal(new DangerLevel(3), forecast.DangerLevelAt(elevation: 1900));
    }

    [Fact]
    public void Assess_IsCritical_WhenProblemMatchesAndSlopeIsAtLeastThirty()
    {
        var forecast = Forecast(dangerRatings: [Rating(3, ElevationBand.All)], problems: [WindSlabEverywhere()]);
        var steepSlope = TerrainSamples.Slope(elevation: 2400, Aspect.N, slopeDegrees: 35);

        Assert.Equal(AttentionLevel.Critical, forecast.Assess(steepSlope).Level);
    }

    [Fact]
    public void Assess_IsToEvaluate_WhenProblemMatchesButSlopeIsBelowThirty()
    {
        var forecast = Forecast(dangerRatings: [Rating(3, ElevationBand.All)], problems: [WindSlabEverywhere()]);
        var moderateSlope = TerrainSamples.Slope(elevation: 2400, Aspect.N, slopeDegrees: 20);

        Assert.Equal(AttentionLevel.ToEvaluate, forecast.Assess(moderateSlope).Level);
    }

    [Fact]
    public void Assess_IsToEvaluate_WhenSteepWithoutProblemAndDangerIsHigh()
    {
        var forecast = Forecast(dangerRatings: [Rating(4, ElevationBand.All)], problems: []);
        var steepSlope = TerrainSamples.Slope(elevation: 2400, Aspect.N, slopeDegrees: 35);

        var assessment = forecast.Assess(steepSlope);

        Assert.Equal(AttentionLevel.ToEvaluate, assessment.Level);
        Assert.True(assessment.IsDiffuseHighDanger);
    }

    [Fact]
    public void Assess_IsNoMatch_WhenSteepWithoutProblemAndDangerIsBelowFour()
    {
        var forecast = Forecast(dangerRatings: [Rating(3, ElevationBand.All)], problems: []);
        var steepSlope = TerrainSamples.Slope(elevation: 2400, Aspect.N, slopeDegrees: 35);

        Assert.Equal(AttentionLevel.NoMatch, forecast.Assess(steepSlope).Level);
    }

    [Fact]
    public void Assess_IsNoMatch_ForFlatTerrain()
    {
        var forecast = Forecast(dangerRatings: [Rating(4, ElevationBand.All)], problems: [WindSlabEverywhere()]);
        var flatTerrain = TerrainSamples.Flat(elevation: 2400);

        Assert.Equal(AttentionLevel.NoMatch, forecast.Assess(flatTerrain).Level);
    }

    [Fact]
    public void Assess_ListsMatchedProblemsOfBothDayPeriods()
    {
        var morningProblem = WindSlabEverywhere(DayPeriod.Earlier);
        var afternoonProblem = new AvalancheProblem(AvalancheProblemType.WetSnow, AspectSet.All, ElevationBand.All, DayPeriod.Later);
        var forecast = Forecast(dangerRatings: [Rating(3, ElevationBand.All)], problems: [morningProblem, afternoonProblem]);
        var steepSlope = TerrainSamples.Slope(elevation: 2400, Aspect.N, slopeDegrees: 35);

        Assert.Equal([morningProblem, afternoonProblem], forecast.Assess(steepSlope).MatchedProblems);
    }

    [Fact]
    public void Assess_FlagsDangerVariesDuringDay_WhenEarlierAndLaterDiffer()
    {
        var forecast = Forecast(
            dangerRatings: [Rating(2, ElevationBand.All, DayPeriod.Earlier), Rating(3, ElevationBand.All, DayPeriod.Later)],
            problems: [WindSlabEverywhere()]);
        var steepSlope = TerrainSamples.Slope(elevation: 2400, Aspect.N, slopeDegrees: 35);

        Assert.True(forecast.Assess(steepSlope).DangerVariesDuringDay);
    }

    [Fact]
    public void Assess_FlagsTreelineEstimate_WhenAMatchedBandUsesTreeline()
    {
        var forecast = Forecast(
            dangerRatings: [Rating(3, new ElevationBand(ElevationBound.Treeline, upper: null))],
            problems: [WindSlabEverywhere()]);
        var steepSlope = TerrainSamples.Slope(elevation: 2400, Aspect.N, slopeDegrees: 35);

        Assert.True(forecast.Assess(steepSlope).UsesTreelineEstimate);
    }

    [Theory]
    [InlineData(35)]
    [InlineData(0)]
    public void Assess_ReportsDangerLevelAtElevation(double slopeDegrees)
    {
        var forecast = Forecast(
            dangerRatings: [Rating(2, Below(1800)), Rating(3, Above(1800))],
            problems: [WindSlabEverywhere()]);
        var terrain = TerrainSamples.Slope(elevation: 2400, Aspect.N, slopeDegrees);

        Assert.Equal(new DangerLevel(3), forecast.Assess(terrain).DangerLevel);
    }

    [Theory]
    [InlineData(2, 3, DayPeriod.Later)]
    [InlineData(3, 3, DayPeriod.AllDay)]
    public void Assess_ReportsPeriodOfHighestDangerLevel(int earlierLevel, int laterLevel, DayPeriod expectedPeriod)
    {
        var forecast = Forecast(
            dangerRatings:
            [
                Rating(earlierLevel, ElevationBand.All, DayPeriod.Earlier),
                Rating(laterLevel, ElevationBand.All, DayPeriod.Later),
            ],
            problems: [WindSlabEverywhere()]);
        var steepSlope = TerrainSamples.Slope(elevation: 2400, Aspect.N, slopeDegrees: 35);

        Assert.Equal(expectedPeriod, forecast.Assess(steepSlope).DangerLevelPeriod);
    }

    [Fact]
    public void Assess_ReportsPeriodOfHighestDangerLevel_ForDiffuseHighDanger()
    {
        var forecast = Forecast(
            dangerRatings: [Rating(3, ElevationBand.All, DayPeriod.Earlier), Rating(4, ElevationBand.All, DayPeriod.Later)],
            problems: []);
        var steepSlope = TerrainSamples.Slope(elevation: 2400, Aspect.N, slopeDegrees: 35);

        var assessment = forecast.Assess(steepSlope);

        Assert.Equal(DayPeriod.Later, assessment.DangerLevelPeriod);
        Assert.True(assessment.DangerVariesDuringDay);
    }

    [Fact]
    public void Assess_Throws_WhenNotRatedAtElevation()
    {
        var ratedOnlyAbove2200 = Forecast(dangerRatings: [Rating(3, Above(2200))], problems: [WindSlabEverywhere()]);
        var lowSlope = TerrainSamples.Slope(elevation: 1500, Aspect.N, slopeDegrees: 35);

        Assert.Throws<InvalidOperationException>(() => ratedOnlyAbove2200.Assess(lowSlope));
    }

    private static RegionForecast Forecast(
        IReadOnlyList<DangerRating> dangerRatings,
        IReadOnlyList<AvalancheProblem> problems) =>
        new(Region, "Gruppo di Tessa", dangerRatings, problems);

    private static DangerRating Rating(int level, ElevationBand elevation, DayPeriod period = DayPeriod.AllDay) =>
        new(new DangerLevel(level), elevation, period);

    private static AvalancheProblem WindSlabEverywhere(DayPeriod period = DayPeriod.AllDay) =>
        new(AvalancheProblemType.WindSlab, AspectSet.All, ElevationBand.All, period);

    private static ElevationBand Above(int meters) => new(ElevationBound.Meters(meters), upper: null);

    private static ElevationBand Below(int meters) => new(lower: null, ElevationBound.Meters(meters));
}
