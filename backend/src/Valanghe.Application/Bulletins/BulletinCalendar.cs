namespace Valanghe.Application.Bulletins;

// I bollettini della fonte pilota valgono per giorni del calendario italiano (research R2).
public static class BulletinCalendar
{
    private const string BulletinTimeZoneId = "Europe/Rome";

    private static readonly TimeZoneInfo BulletinTimeZone = TimeZoneInfo.FindSystemTimeZoneById(BulletinTimeZoneId);

    public static DateOnly Today(TimeProvider timeProvider) =>
        DateOnly.FromDateTime(TimeZoneInfo.ConvertTime(timeProvider.GetUtcNow(), BulletinTimeZone).DateTime);
}
