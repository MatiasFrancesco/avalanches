namespace Valanghe.Domain.Routes;

public static class OutingDatePolicy
{
    private const string OutingDateNotAllowedCode = "outing-date-not-allowed";

    public static IReadOnlyList<DateOnly> AllowedDates(DateOnly today) => [today, TomorrowOf(today)];

    public static DateOnly ProposedDate(DateOnly today, bool tomorrowBulletinPublished) =>
        tomorrowBulletinPublished ? TomorrowOf(today) : today;

    public static void EnsureAllowed(DateOnly outingDate, DateOnly today)
    {
        if (!AllowedDates(today).Contains(outingDate))
        {
            throw new RouteValidationException(OutingDateNotAllowedCode, "L'uscita si può pianificare solo per oggi o domani.");
        }
    }

    private static DateOnly TomorrowOf(DateOnly today) => today.AddDays(1);
}
