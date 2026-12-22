using Valanghe.Domain.Geography;

namespace Valanghe.Application.Routes;

public interface ITerrainModel
{
    /// <summary>Attribuzione richiesta dalle licenze dei dati del terreno.</summary>
    string Attribution { get; }

    /// <summary>
    /// Restituisce la quota di ogni punto, nello stesso ordine; <c>null</c> dove il modello del terreno non ha dati.
    /// </summary>
    Task<IReadOnlyList<double?>> GetElevationsAsync(IReadOnlyList<GeoPoint> points, CancellationToken cancellationToken);
}
