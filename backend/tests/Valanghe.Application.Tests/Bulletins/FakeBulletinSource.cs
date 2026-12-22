using Valanghe.Application.Bulletins;
using Valanghe.Domain.Bulletins;

namespace Valanghe.Application.Tests.Bulletins;

internal sealed class FakeBulletinSource : IBulletinSource
{
    private readonly Dictionary<DateOnly, Bulletin> _publishedBulletins = [];
    private bool _isUnavailable;

    public void Publish(Bulletin bulletin) => _publishedBulletins[bulletin.ValidityDate] = bulletin;

    public void MakeUnavailable() => _isUnavailable = true;

    public Task<BulletinFetchResult> FetchAsync(DateOnly validityDate, CancellationToken cancellationToken)
    {
        if (_isUnavailable)
        {
            throw new BulletinSourceUnavailableException("Fonte finta non raggiungibile.");
        }

        return Task.FromResult<BulletinFetchResult>(
            _publishedBulletins.TryGetValue(validityDate, out var bulletin)
                ? new BulletinFetchResult.Published(bulletin)
                : new BulletinFetchResult.NotPublished());
    }
}
