using Valanghe.Domain.Routes;

namespace Valanghe.Application.Routes;

public interface IPlaceFinder
{
    Task<IReadOnlyList<Place>> FindAsync(PlaceQuery query, CancellationToken cancellationToken);
}
