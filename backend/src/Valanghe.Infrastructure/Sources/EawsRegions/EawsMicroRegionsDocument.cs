using System.Text.Json;
using System.Text.Json.Serialization;

namespace Valanghe.Infrastructure.Sources.EawsRegions;

internal sealed record EawsMicroRegionsDocument(IReadOnlyList<EawsMicroRegionFeature> Features);

internal sealed record EawsMicroRegionFeature(EawsMicroRegionProperties Properties, JsonElement Geometry);

internal sealed record EawsMicroRegionProperties(
    string Id,
    [property: JsonPropertyName("start_date")] DateOnly? StartDate,
    [property: JsonPropertyName("end_date")] DateOnly? EndDate)
{
    // Il repository EAWS conserva anche i confini storici: vale solo il poligono in vigore oggi.
    public bool IsInForceOn(DateOnly day) => (StartDate is null || StartDate <= day) && (EndDate is null || EndDate > day);
}
