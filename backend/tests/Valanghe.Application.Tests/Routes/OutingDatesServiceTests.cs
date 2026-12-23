using Microsoft.Extensions.Time.Testing;
using Valanghe.Application.Routes;
using Valanghe.Application.Tests.Bulletins;

namespace Valanghe.Application.Tests.Routes;

public class OutingDatesServiceTests
{
    private static readonly DateOnly Today = new(2026, 12, 22);
    private static readonly DateOnly Tomorrow = new(2026, 12, 23);

    private readonly InMemoryBulletinRepository _bulletins = new();
    private readonly FakeTimeProvider _timeProvider = new(new DateTimeOffset(2026, 12, 22, 9, 0, 0, TimeSpan.Zero));

    [Fact]
    public async Task GetAsync_ReturnsTodayAndTomorrowWithBulletinInfo()
    {
        var todayBulletin = RouteBulletins.WindSlabOnNorthernAspectsAbove2200(Today);
        await _bulletins.SaveAsync(todayBulletin, TestContext.Current.CancellationToken);

        var outingDates = await CreateService().GetAsync(TestContext.Current.CancellationToken);

        Assert.Equal([Today, Tomorrow], outingDates.Dates.Select(option => option.Date));
        Assert.Same(todayBulletin, outingDates.Dates[0].Bulletin);
        Assert.Null(outingDates.Dates[1].Bulletin);
    }

    [Fact]
    public async Task GetAsync_ProposesTomorrow_WhenItsBulletinIsPublished()
    {
        await _bulletins.SaveAsync(RouteBulletins.WindSlabOnNorthernAspectsAbove2200(Tomorrow), TestContext.Current.CancellationToken);

        var outingDates = await CreateService().GetAsync(TestContext.Current.CancellationToken);

        Assert.Equal(Tomorrow, outingDates.ProposedDate);
    }

    [Fact]
    public async Task GetAsync_MarksBulletinExpired_FromValidUntil()
    {
        var todayBulletin = RouteBulletins.WindSlabOnNorthernAspectsAbove2200(Today);
        await _bulletins.SaveAsync(todayBulletin, TestContext.Current.CancellationToken);
        _timeProvider.SetUtcNow(todayBulletin.ValidUntil);

        var outingDates = await CreateService().GetAsync(TestContext.Current.CancellationToken);

        Assert.True(outingDates.Dates[0].IsBulletinExpired);
    }

    private OutingDatesService CreateService() => new(_bulletins, _timeProvider);
}
