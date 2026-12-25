using Valanghe.Domain.Routes;

namespace Valanghe.Application.Routes;

public sealed class PlaceSearchService(IPlaceFinder placeFinder)
{
    public Task<IReadOnlyList<Place>> SearchAsync(string text, CancellationToken cancellationToken) =>
        placeFinder.FindAsync(new PlaceQuery(text), cancellationToken);
}
