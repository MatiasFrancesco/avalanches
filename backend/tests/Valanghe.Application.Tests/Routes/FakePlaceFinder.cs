using Valanghe.Application.Routes;
using Valanghe.Domain.Routes;

namespace Valanghe.Application.Tests.Routes;

internal sealed class FakePlaceFinder(params Place[] places) : IPlaceFinder
{
    public List<PlaceQuery> ReceivedQueries { get; } = [];

    public Task<IReadOnlyList<Place>> FindAsync(PlaceQuery query, CancellationToken cancellationToken)
    {
        ReceivedQueries.Add(query);
        return Task.FromResult<IReadOnlyList<Place>>(places);
    }
}
