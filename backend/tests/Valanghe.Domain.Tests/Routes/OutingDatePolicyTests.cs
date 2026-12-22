using Valanghe.Domain.Routes;

namespace Valanghe.Domain.Tests.Routes;

public class OutingDatePolicyTests
{
    private static readonly DateOnly Today = new(2026, 12, 22);
    private static readonly DateOnly Tomorrow = new(2026, 12, 23);

    [Fact]
    public void AllowedDates_AreTodayAndTomorrow()
    {
        Assert.Equal([Today, Tomorrow], OutingDatePolicy.AllowedDates(Today));
    }

    [Theory]
    [InlineData(-1)]
    [InlineData(2)]
    public void EnsureAllowed_ThrowsOutingDateNotAllowed_ForOtherDates(int daysFromToday)
    {
        var exception = Assert.Throws<RouteValidationException>(
            () => OutingDatePolicy.EnsureAllowed(Today.AddDays(daysFromToday), Today));

        Assert.Equal("outing-date-not-allowed", exception.ErrorCode);
    }

    [Fact]
    public void ProposedDate_IsTomorrow_WhenItsBulletinIsPublished()
    {
        Assert.Equal(Tomorrow, OutingDatePolicy.ProposedDate(Today, tomorrowBulletinPublished: true));
    }

    [Fact]
    public void ProposedDate_IsToday_Otherwise()
    {
        Assert.Equal(Today, OutingDatePolicy.ProposedDate(Today, tomorrowBulletinPublished: false));
    }
}
