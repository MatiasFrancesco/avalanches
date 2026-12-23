using Valanghe.Domain.Geography;
using Valanghe.Domain.Routes;

namespace Valanghe.Api.Dtos;

public sealed record GeoPointDto(double Latitude, double Longitude)
{
    private const string InvalidCoordinatesCode = "invalid-coordinates";
    private const string InvalidCoordinatesMessage =
        "Coordinate non valide: la latitudine va da -90 a 90 e la longitudine da -180 a 180.";

    public static GeoPointDto From(GeoPoint point) => new(point.Latitude, point.Longitude);

    // I limiti delle coordinate li conosce il dominio: qui si traduce il suo rifiuto nell'errore del contratto.
    public GeoPoint ToGeoPoint()
    {
        try
        {
            return new GeoPoint(Latitude, Longitude);
        }
        catch (ArgumentOutOfRangeException)
        {
            throw new RouteValidationException(InvalidCoordinatesCode, InvalidCoordinatesMessage);
        }
    }
}
