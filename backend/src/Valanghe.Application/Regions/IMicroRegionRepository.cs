namespace Valanghe.Application.Regions;

public interface IMicroRegionRepository
{
    Task<bool> AnyAsync(CancellationToken cancellationToken);

    Task SaveAllAsync(IReadOnlyList<MicroRegionGeometry> regions, CancellationToken cancellationToken);

    Task<IReadOnlyList<MicroRegionGeometry>> GetAllAsync(CancellationToken cancellationToken);
}
