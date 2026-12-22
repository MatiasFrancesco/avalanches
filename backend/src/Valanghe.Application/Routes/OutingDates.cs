using Valanghe.Domain.Bulletins;

namespace Valanghe.Application.Routes;

public sealed record OutingDates(DateOnly ProposedDate, IReadOnlyList<OutingDateOption> Dates);

public sealed record OutingDateOption(DateOnly Date, Bulletin? Bulletin, bool IsBulletinExpired);
