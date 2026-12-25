using System.Text.Json.Serialization;
using Valanghe.Domain.Geography;
using Valanghe.Domain.Routes;

namespace Valanghe.Infrastructure.Sources.Geoapify;

internal sealed record GeoapifyDocument([property: JsonRequired] IReadOnlyList<GeoapifyResult> Results)
{
    public IReadOnlyList<Place> ToPlaces() =>
        [.. Results.Where(result => result.HasLabel && result.HasPosition).Select(result => result.ToPlace())];
}

internal sealed record GeoapifyResult(
    string? Name,
    [property: JsonPropertyName("address_line1")] string? AddressLine1,
    [property: JsonPropertyName("address_line2")] string? AddressLine2,
    [property: JsonPropertyName("lat")] double? Latitude,
    [property: JsonPropertyName("lon")] double? Longitude)
{
    public bool HasLabel => !string.IsNullOrWhiteSpace(Label);

    public bool HasPosition =>
        Latitude is >= -GeoPoint.MaxLatitude and <= GeoPoint.MaxLatitude
        && Longitude is >= -GeoPoint.MaxLongitude and <= GeoPoint.MaxLongitude;

    private string? Label => Name ?? AddressLine1;

    public Place ToPlace() => new(Label!, AddressLine2 ?? string.Empty, new GeoPoint(Latitude!.Value, Longitude!.Value));
}
