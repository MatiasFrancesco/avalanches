using Valanghe.Application.Regions;

namespace Valanghe.Application.Tests.Regions;

internal sealed class InMemoryMicroRegionRepository : IMicroRegionRepository
{
    private readonly List<MicroRegionGeometry> _regions = [];

    public IReadOnlyList<MicroRegionGeometry> Regions => _regions;

    public Task<bool> AnyAsync(CancellationToken cancellationToken) => Task.FromResult(_regions.Count > 0);

    public Task SaveAllAsync(IReadOnlyList<MicroRegionGeometry> regions, CancellationToken cancellationToken)
    {
        _regions.AddRange(regions);
        return Task.CompletedTask;
    }

    public Task<IReadOnlyList<MicroRegionGeometry>> GetAllAsync(CancellationToken cancellationToken) =>
        Task.FromResult(Regions);
}
