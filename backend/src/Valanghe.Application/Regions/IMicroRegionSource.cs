namespace Valanghe.Application.Regions;

public interface IMicroRegionSource
{
    Task<IReadOnlyList<MicroRegionGeometry>> FetchAsync(CancellationToken cancellationToken);
}
