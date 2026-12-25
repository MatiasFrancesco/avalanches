using Valanghe.Application.Routes;
using Valanghe.Domain.Routes;

namespace Valanghe.Api.Tests.Outings;

internal sealed class UnavailablePlaceFinder : IPlaceFinder
{
    public const string Cause = "quota esaurita";

    public Task<IReadOnlyList<Place>> FindAsync(PlaceQuery query, CancellationToken cancellationToken) =>
        throw new PlaceSearchUnavailableException(Cause);
}
