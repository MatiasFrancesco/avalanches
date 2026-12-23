using Microsoft.Extensions.Time.Testing;
using Valanghe.Application.Regions;
using Valanghe.Application.Routes;
using Valanghe.Application.Tests.Bulletins;
using Valanghe.Domain.Bulletins;
using Valanghe.Domain.Regions;
using Valanghe.Domain.Routes;

namespace Valanghe.Application.Tests.Routes;

public class RouteAssessmentServiceTests
{
    private static readonly DateOnly Today = new(2026, 12, 22);

    private readonly InMemoryBulletinRepository _bulletins = new();
    private readonly FakeMicroRegionLocator _locator = new();
    private readonly FakeTerrainModel _terrain = new();
    private readonly FakeTimeProvider _timeProvider = new(new DateTimeOffset(2026, 12, 22, 9, 0, 0, TimeSpan.Zero));

    [Fact]
    public async Task AssessAsync_ClassifiesEachSegmentWithItsRegionForecast()
    {
        await _bulletins.SaveAsync(RouteBulletins.WindSlabOnNorthernAspectsAbove2200(Today), TestContext.Current.CancellationToken);
        _terrain.Surface = RouteTerrains.SteepNorthSlopeThenFlatValley;

        var assessment = await CreateService().AssessAsync(Today, RouteTerrains.NorthwardRoute, TestContext.Current.CancellationToken);

        Assert.Equal([AttentionLevel.Critical, AttentionLevel.NoMatch], assessment.Segments.Select(segment => segment.Level));
    }

    [Fact]
    public async Task AssessAsync_MarksAllSegmentsNoValidBulletin_WhenBulletinIsMissing()
    {
        _terrain.Surface = RouteTerrains.SteepNorthSlopeThenFlatValley;

        var assessment = await CreateService().AssessAsync(Today, RouteTerrains.NorthwardRoute, TestContext.Current.CancellationToken);

        Assert.All(assessment.Segments, segment => Assert.Equal(UnavailabilityReason.NoValidBulletin, segment.Unavailability));
    }

    [Fact]
    public async Task AssessAsync_MarksAllSegmentsNoValidBulletin_WhenBulletinHasExpired()
    {
        var bulletin = RouteBulletins.WindSlabOnNorthernAspectsAbove2200(Today);
        await _bulletins.SaveAsync(bulletin, TestContext.Current.CancellationToken);
        _terrain.Surface = RouteTerrains.SteepNorthSlopeThenFlatValley;
        _timeProvider.SetUtcNow(bulletin.ValidUntil.AddMinutes(1));

        var assessment = await CreateService().AssessAsync(Today, RouteTerrains.NorthwardRoute, TestContext.Current.CancellationToken);

        Assert.All(assessment.Segments, segment => Assert.Equal(UnavailabilityReason.NoValidBulletin, segment.Unavailability));
    }

    [Fact]
    public async Task AssessAsync_UsesBulletinPublishedBeforeItsValidityStarts()
    {
        var tomorrow = Today.AddDays(1);
        var tomorrowBulletin = RouteBulletins.WindSlabOnNorthernAspectsAbove2200(tomorrow);
        await _bulletins.SaveAsync(tomorrowBulletin, TestContext.Current.CancellationToken);
        _terrain.Surface = RouteTerrains.SteepNorthSlopeThenFlatValley;
        _timeProvider.SetUtcNow(tomorrowBulletin.ValidFrom.AddMinutes(-15));

        var assessment = await CreateService().AssessAsync(tomorrow, RouteTerrains.NorthwardRoute, TestContext.Current.CancellationToken);

        Assert.Equal([AttentionLevel.Critical, AttentionLevel.NoMatch], assessment.Segments.Select(segment => segment.Level));
    }

    [Fact]
    public async Task AssessAsync_MarksRegionNotCovered_WhenPointIsOutsideRegions()
    {
        await _bulletins.SaveAsync(RouteBulletins.WindSlabOnNorthernAspectsAbove2200(Today), TestContext.Current.CancellationToken);
        _terrain.Surface = RouteTerrains.SteepNorthSlopeThenFlatValley;
        _locator.Lookup = _ => new MicroRegionLookup.OutsideCoverage();

        var assessment = await CreateService().AssessAsync(Today, RouteTerrains.NorthwardRoute, TestContext.Current.CancellationToken);

        Assert.All(assessment.Segments, segment => Assert.Equal(UnavailabilityReason.RegionNotCovered, segment.Unavailability));
    }

    [Fact]
    public async Task AssessAsync_MarksRegionNotCovered_WhenBulletinHasNoForecastForRegion()
    {
        await _bulletins.SaveAsync(RouteBulletins.WindSlabOnNorthernAspectsAbove2200(Today), TestContext.Current.CancellationToken);
        _terrain.Surface = RouteTerrains.SteepNorthSlopeThenFlatValley;
        _locator.Lookup = _ => new MicroRegionLookup.Found(MicroRegionId.Create("AT-07-01"));

        var assessment = await CreateService().AssessAsync(Today, RouteTerrains.NorthwardRoute, TestContext.Current.CancellationToken);

        Assert.All(assessment.Segments, segment => Assert.Equal(UnavailabilityReason.RegionNotCovered, segment.Unavailability));
    }

    [Fact]
    public async Task AssessAsync_MarksNoRating_WhenForecastIsUnrated()
    {
        await _bulletins.SaveAsync(BulletinSamples.For(Today), TestContext.Current.CancellationToken);
        _terrain.Surface = RouteTerrains.SteepNorthSlopeThenFlatValley;

        var assessment = await CreateService().AssessAsync(Today, RouteTerrains.NorthwardRoute, TestContext.Current.CancellationToken);

        Assert.All(assessment.Segments, segment => Assert.Equal(UnavailabilityReason.NoRating, segment.Unavailability));
    }

    [Fact]
    public async Task AssessAsync_MarksNoRating_WhenNoRatingCoversSegmentElevation()
    {
        await _bulletins.SaveAsync(RouteBulletins.WindSlabRatedOnlyAbove2200(Today), TestContext.Current.CancellationToken);
        _terrain.Surface = RouteTerrains.SteepNorthSlopeThenFlatValley;

        var assessment = await CreateService().AssessAsync(Today, RouteTerrains.NorthwardRoute, TestContext.Current.CancellationToken);

        Assert.Equal([null, UnavailabilityReason.NoRating], assessment.Segments.Select(segment => segment.Unavailability));
    }

    [Fact]
    public async Task AssessAsync_MarksTerrainMissing_WhenAnElevationIsMissing()
    {
        await _bulletins.SaveAsync(RouteBulletins.WindSlabOnNorthernAspectsAbove2200(Today), TestContext.Current.CancellationToken);
        _terrain.Surface = RouteTerrains.SteepNorthSlopeThenNoData;

        var assessment = await CreateService().AssessAsync(Today, RouteTerrains.NorthwardRoute, TestContext.Current.CancellationToken);

        Assert.Equal([null, UnavailabilityReason.TerrainMissing], assessment.Segments.Select(segment => segment.Unavailability));
    }

    [Fact]
    public async Task AssessAsync_Throws_WhenOutingDateIsNotAllowed()
    {
        var exception = await Assert.ThrowsAsync<RouteValidationException>(
            () => CreateService().AssessAsync(Today.AddDays(2), RouteTerrains.NorthwardRoute, TestContext.Current.CancellationToken));

        Assert.Equal("outing-date-not-allowed", exception.ErrorCode);
    }

    [Fact]
    public async Task AssessAsync_ReturnsSummaryAndBulletinInfo()
    {
        var bulletin = RouteBulletins.WindSlabOnNorthernAspectsAbove2200(Today);
        await _bulletins.SaveAsync(bulletin, TestContext.Current.CancellationToken);
        _terrain.Surface = RouteTerrains.SteepNorthSlopeThenFlatValley;

        var assessment = await CreateService().AssessAsync(Today, RouteTerrains.NorthwardRoute, TestContext.Current.CancellationToken);

        Assert.Equal(Today, assessment.OutingDate);
        Assert.Same(bulletin, assessment.Bulletin);
        Assert.Equal(80, assessment.Summary.LengthMeters, tolerance: 0.01);
        Assert.Equal(1, assessment.Summary.CountsByLevel[AttentionLevel.Critical]);
    }

    [Fact]
    public async Task AssessAsync_ListsAttributionsOfCrossedRegionsAndTerrain()
    {
        var bulletin = RouteBulletins.WindSlabOnNorthernAspectsAbove2200(Today);
        await _bulletins.SaveAsync(bulletin, TestContext.Current.CancellationToken);
        _terrain.Surface = RouteTerrains.SteepNorthSlopeThenFlatValley;

        var assessment = await CreateService().AssessAsync(Today, RouteTerrains.NorthwardRoute, TestContext.Current.CancellationToken);

        Assert.Equal([bulletin.Source.AttributionFor(RouteBulletins.Tessa), _terrain.Attribution], assessment.Attributions);
    }

    [Fact]
    public async Task AssessAsync_OmitsAttributionsOfRegionsNotCrossed()
    {
        var bulletin = RouteBulletins.WindSlabInTessaAndInATyroleanRegion(Today);
        await _bulletins.SaveAsync(bulletin, TestContext.Current.CancellationToken);
        _terrain.Surface = RouteTerrains.SteepNorthSlopeThenFlatValley;

        var assessment = await CreateService().AssessAsync(Today, RouteTerrains.NorthwardRoute, TestContext.Current.CancellationToken);

        Assert.Equal([bulletin.Source.AttributionFor(RouteBulletins.Tessa), _terrain.Attribution], assessment.Attributions);
    }

    [Fact]
    public async Task AssessAsync_BuildsEquipmentFromProblemsOfFlaggedSegments()
    {
        await _bulletins.SaveAsync(RouteBulletins.WindSlabOnNorthernAspectsAbove2200(Today), TestContext.Current.CancellationToken);
        _terrain.Surface = RouteTerrains.SteepNorthSlopeThenFlatValley;

        var assessment = await CreateService().AssessAsync(Today, RouteTerrains.NorthwardRoute, TestContext.Current.CancellationToken);

        Assert.Equal(
            [EquipmentItem.AirbagPack, EquipmentItem.Helmet],
            assessment.Equipment.Suggestions.Select(suggestion => suggestion.Item));
        Assert.All(
            assessment.Equipment.Suggestions,
            suggestion => Assert.Equal([AvalancheProblemType.WindSlab], suggestion.MotivatedBy));
    }

    [Fact]
    public async Task AssessAsync_FlagsEquipmentWhenSomeSegmentsAreUnavailable()
    {
        await _bulletins.SaveAsync(RouteBulletins.WindSlabOnNorthernAspectsAbove2200(Today), TestContext.Current.CancellationToken);
        _terrain.Surface = RouteTerrains.SteepNorthSlopeThenNoData;

        var assessment = await CreateService().AssessAsync(Today, RouteTerrains.NorthwardRoute, TestContext.Current.CancellationToken);

        Assert.True(assessment.Equipment.IgnoresUnavailableSegments);
    }

    private RouteAssessmentService CreateService() => new(_bulletins, _locator, _terrain, _timeProvider);
}
