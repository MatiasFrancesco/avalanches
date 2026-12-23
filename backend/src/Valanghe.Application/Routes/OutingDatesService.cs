using Valanghe.Application.Bulletins;
using Valanghe.Domain.Routes;

namespace Valanghe.Application.Routes;

public sealed class OutingDatesService(IBulletinRepository bulletins, TimeProvider timeProvider)
{
    public async Task<OutingDates> GetAsync(CancellationToken cancellationToken)
    {
        var today = BulletinCalendar.Today(timeProvider);
        var options = new List<OutingDateOption>();
        foreach (var date in OutingDatePolicy.AllowedDates(today))
        {
            options.Add(await OptionForAsync(date, cancellationToken));
        }

        var tomorrowBulletinPublished = options.Single(option => option.Date > today).Bulletin is not null;
        return new OutingDates(OutingDatePolicy.ProposedDate(today, tomorrowBulletinPublished), options);
    }

    private async Task<OutingDateOption> OptionForAsync(DateOnly date, CancellationToken cancellationToken)
    {
        var bulletin = await bulletins.FindAsync(date, cancellationToken);
        var isBulletinExpired = bulletin?.IsExpiredAt(timeProvider.GetUtcNow()) ?? false;
        return new OutingDateOption(date, bulletin, isBulletinExpired);
    }
}
