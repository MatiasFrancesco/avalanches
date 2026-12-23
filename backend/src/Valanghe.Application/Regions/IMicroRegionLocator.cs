using Valanghe.Domain.Geography;

namespace Valanghe.Application.Regions;

public interface IMicroRegionLocator
{
    Task<MicroRegionLookup> LocateAsync(GeoPoint point, CancellationToken cancellationToken);
}
