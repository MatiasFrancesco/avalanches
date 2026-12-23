using Valanghe.Domain.Bulletins;
using Valanghe.Domain.Regions;

namespace Valanghe.Domain.Tests.Bulletins;

public class BulletinTests
{
    private static readonly DateTimeOffset ValidFrom = new(2026, 12, 22, 16, 0, 0, TimeSpan.Zero);
    private static readonly DateTimeOffset ValidUntil = new(2026, 12, 23, 16, 0, 0, TimeSpan.Zero);

    private static readonly BulletinDraft ValidDraft = new(
        ValidityDate: new DateOnly(2026, 12, 23),
        ValidFrom,
        ValidUntil,
        PublishedAt: ValidFrom,
        Forecasts: [ForecastOf("IT-32-BZ-01")]);

    [Fact]
    public void Constructor_Throws_WhenValidFromIsNotBeforeValidUntil()
    {
        var draft = ValidDraft with { ValidFrom = ValidUntil };

        Assert.Throws<ArgumentException>(draft.Build);
    }

    [Fact]
    public void Constructor_Throws_WhenPublishedAfterValidUntil()
    {
        var draft = ValidDraft with { PublishedAt = ValidUntil.AddMinutes(1) };

        Assert.Throws<ArgumentException>(draft.Build);
    }

    [Theory]
    [InlineData]
    [InlineData("IT-32-BZ-01", "IT-32-BZ-01")]
    public void Constructor_Throws_WhenForecastsAreEmptyOrRegionsRepeat(params string[] regionIds)
    {
        var draft = ValidDraft with { Forecasts = [.. regionIds.Select(ForecastOf)] };

        Assert.Throws<ArgumentException>(draft.Build);
    }

    [Theory]
    [InlineData(-60, false)]
    [InlineData(0, true)]
    public void IsExpiredAt_IsTrueFromValidUntil(int minutesFromValidUntil, bool expectedExpired)
    {
        var bulletin = ValidDraft.Build();

        Assert.Equal(expectedExpired, bulletin.IsExpiredAt(ValidUntil.AddMinutes(minutesFromValidUntil)));
    }

    [Fact]
    public void TryGetForecast_ReturnsForecastOfRegion()
    {
        var trentoForecast = ForecastOf("IT-32-TN-01");
        var bulletin = (ValidDraft with { Forecasts = [ForecastOf("IT-32-BZ-01"), trentoForecast] }).Build();

        Assert.True(bulletin.TryGetForecast(MicroRegionId.Create("IT-32-TN-01"), out var forecast));
        Assert.Same(trentoForecast, forecast);
    }

    [Fact]
    public void TryGetForecast_IsFalse_ForUnknownRegion()
    {
        var bulletin = ValidDraft.Build();

        Assert.False(bulletin.TryGetForecast(MicroRegionId.Create("AT-07-01"), out _));
    }

    [Fact]
    public void Supersedes_IsTrue_ForSameSourceAndDateWithLaterPublication()
    {
        var original = ValidDraft.Build();
        var update = (ValidDraft with { PublishedAt = ValidFrom.AddHours(2) }).Build();

        Assert.True(update.Supersedes(original));
    }

    [Fact]
    public void Supersedes_IsFalse_ForAnotherValidityDate()
    {
        var today = ValidDraft.Build();
        var tomorrow = (ValidDraft with
        {
            ValidityDate = ValidDraft.ValidityDate.AddDays(1),
            ValidFrom = ValidUntil,
            ValidUntil = ValidUntil.AddDays(1),
            PublishedAt = ValidUntil,
        }).Build();

        Assert.False(tomorrow.Supersedes(today));
    }

    private static RegionForecast ForecastOf(string regionId) =>
        new(MicroRegionId.Create(regionId), "Gruppo di Tessa", dangerRatings: [], problems: []);

    private sealed record BulletinDraft(
        DateOnly ValidityDate,
        DateTimeOffset ValidFrom,
        DateTimeOffset ValidUntil,
        DateTimeOffset PublishedAt,
        IReadOnlyList<RegionForecast> Forecasts)
    {
        public Bulletin Build() => new(
            BulletinSource.Euregio,
            ValidityDate,
            ValidFrom,
            ValidUntil,
            PublishedAt,
            isUnscheduled: false,
            Forecasts);
    }
}
