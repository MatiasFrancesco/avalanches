using Valanghe.Application.Routes;
using Valanghe.Domain.Routes;

namespace Valanghe.Api.Tests.Outings;

internal sealed class FakePlaceFinder(params Place[] places) : IPlaceFinder
{
    public Task<IReadOnlyList<Place>> FindAsync(PlaceQuery query, CancellationToken cancellationToken) =>
        Task.FromResult<IReadOnlyList<Place>>(places);
}
