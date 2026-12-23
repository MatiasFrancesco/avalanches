using Valanghe.Application.Routes;
using Valanghe.Domain.Geography;

namespace Valanghe.Application.Tests.Routes;

internal sealed class FakeTerrainModel : ITerrainModel
{
    public string Attribution => "Dati del terreno: modello di prova";

    public Func<GeoPoint, double?> Surface { get; set; } = _ => null;

    public Task<IReadOnlyList<double?>> GetElevationsAsync(IReadOnlyList<GeoPoint> points, CancellationToken cancellationToken) =>
        Task.FromResult<IReadOnlyList<double?>>([.. points.Select(Surface)]);
}
