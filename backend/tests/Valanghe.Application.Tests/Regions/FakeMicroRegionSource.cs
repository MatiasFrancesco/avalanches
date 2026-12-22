using Valanghe.Application.Regions;

namespace Valanghe.Application.Tests.Regions;

internal sealed class FakeMicroRegionSource : IMicroRegionSource
{
    public IReadOnlyList<MicroRegionGeometry> Regions { get; set; } = [];

    public Task<IReadOnlyList<MicroRegionGeometry>> FetchAsync(CancellationToken cancellationToken) =>
        Task.FromResult(Regions);
}
