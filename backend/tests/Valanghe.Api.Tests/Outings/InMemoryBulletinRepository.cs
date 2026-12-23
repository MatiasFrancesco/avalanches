using Valanghe.Application.Bulletins;
using Valanghe.Domain.Bulletins;

namespace Valanghe.Api.Tests.Outings;

internal sealed class InMemoryBulletinRepository : IBulletinRepository
{
    private readonly Dictionary<DateOnly, Bulletin> _bulletinsByValidityDate = [];

    public Task<Bulletin?> FindAsync(DateOnly validityDate, CancellationToken cancellationToken) =>
        Task.FromResult(_bulletinsByValidityDate.GetValueOrDefault(validityDate));

    public Task SaveAsync(Bulletin bulletin, CancellationToken cancellationToken)
    {
        _bulletinsByValidityDate[bulletin.ValidityDate] = bulletin;
        return Task.CompletedTask;
    }
}
