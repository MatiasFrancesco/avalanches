using Valanghe.Application.Bulletins;
using Valanghe.Domain.Bulletins;

namespace Valanghe.Application.Tests.Bulletins;

internal sealed class InMemoryBulletinRepository : IBulletinRepository
{
    private readonly SortedDictionary<DateOnly, Bulletin> _bulletinsByValidityDate = [];

    public IReadOnlyList<Bulletin> Bulletins => [.. _bulletinsByValidityDate.Values];

    public Task<Bulletin?> FindAsync(DateOnly validityDate, CancellationToken cancellationToken) =>
        Task.FromResult(_bulletinsByValidityDate.GetValueOrDefault(validityDate));

    public Task SaveAsync(Bulletin bulletin, CancellationToken cancellationToken)
    {
        _bulletinsByValidityDate[bulletin.ValidityDate] = bulletin;
        return Task.CompletedTask;
    }
}
