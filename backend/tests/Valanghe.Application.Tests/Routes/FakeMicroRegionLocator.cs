using Valanghe.Application.Regions;
using Valanghe.Domain.Geography;

namespace Valanghe.Application.Tests.Routes;

internal sealed class FakeMicroRegionLocator : IMicroRegionLocator
{
    public Func<GeoPoint, MicroRegionLookup> Lookup { get; set; } = _ => new MicroRegionLookup.Found(RouteBulletins.Tessa);

    public Task<MicroRegionLookup> LocateAsync(GeoPoint point, CancellationToken cancellationToken) =>
        Task.FromResult(Lookup(point));
}
