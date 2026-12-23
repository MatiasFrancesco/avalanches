using Valanghe.Application.Bulletins;
using Valanghe.Application.Regions;
using Valanghe.Domain.Bulletins;
using Valanghe.Domain.Regions;

namespace Valanghe.Infrastructure.Tests.Ingestion;

internal sealed class CountingBulletinSource : IBulletinSource
{
    private int _fetchCalls;
    private int _failuresLeft;

    public int FetchCalls => Volatile.Read(ref _fetchCalls);

    public void FailNextFetch() => _failuresLeft = 1;

    public Task<BulletinFetchResult> FetchAsync(DateOnly validityDate, CancellationToken cancellationToken)
    {
        Interlocked.Increment(ref _fetchCalls);
        if (Interlocked.Exchange(ref _failuresLeft, 0) > 0)
            throw new InvalidOperationException("Errore inatteso della fonte.");

        return Task.FromResult<BulletinFetchResult>(new BulletinFetchResult.NotPublished());
    }
}

internal sealed class EmptyBulletinRepository : IBulletinRepository
{
    public Task<Bulletin?> FindAsync(DateOnly validityDate, CancellationToken cancellationToken) =>
        Task.FromResult<Bulletin?>(null);

    public Task SaveAsync(Bulletin bulletin, CancellationToken cancellationToken) => Task.CompletedTask;
}

internal sealed class StubMicroRegionSource : IMicroRegionSource
{
    public static readonly MicroRegionGeometry Tessa = new(
        MicroRegionId.Create("IT-32-BZ-01"),
        """{"type":"Polygon","coordinates":[[[11.0,46.7],[11.1,46.7],[11.1,46.8],[11.0,46.7]]]}""",
        "v9.6.0");

    public Task<IReadOnlyList<MicroRegionGeometry>> FetchAsync(CancellationToken cancellationToken) =>
        Task.FromResult<IReadOnlyList<MicroRegionGeometry>>([Tessa]);
}
