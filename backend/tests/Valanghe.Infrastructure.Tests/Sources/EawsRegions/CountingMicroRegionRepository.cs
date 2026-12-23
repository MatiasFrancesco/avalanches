using Valanghe.Application.Regions;

namespace Valanghe.Infrastructure.Tests.Sources.EawsRegions;

internal sealed class CountingMicroRegionRepository(params MicroRegionGeometry[] regions) : IMicroRegionRepository
{
    private readonly List<MicroRegionGeometry> _regions = [.. regions];

    public int GetAllCalls { get; private set; }

    public Task<bool> AnyAsync(CancellationToken cancellationToken) => Task.FromResult(_regions.Count > 0);

    public Task SaveAllAsync(IReadOnlyList<MicroRegionGeometry> regions, CancellationToken cancellationToken)
    {
        _regions.AddRange(regions);
        return Task.CompletedTask;
    }

    public Task<IReadOnlyList<MicroRegionGeometry>> GetAllAsync(CancellationToken cancellationToken)
    {
        GetAllCalls++;
        return Task.FromResult<IReadOnlyList<MicroRegionGeometry>>([.. _regions]);
    }
}
