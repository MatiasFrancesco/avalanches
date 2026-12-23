using Valanghe.Application.Regions;
using Valanghe.Domain.Geography;

namespace Valanghe.Api.Tests.Outings;

/// <summary>Colloca ogni punto nella micro-region del Gruppo di Tessa.</summary>
internal sealed class TessaLocator : IMicroRegionLocator
{
    public Task<MicroRegionLookup> LocateAsync(GeoPoint point, CancellationToken cancellationToken) =>
        Task.FromResult<MicroRegionLookup>(new MicroRegionLookup.Found(ApiBulletins.Tessa));
}
