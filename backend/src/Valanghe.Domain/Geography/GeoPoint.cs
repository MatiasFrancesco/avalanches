namespace Valanghe.Domain.Geography;

public sealed record GeoPoint
{
    private const double MaxLatitude = 90;
    private const double MaxLongitude = 180;
    private const double MeanEarthRadiusMeters = 6_371_000;

    public GeoPoint(double latitude, double longitude)
    {
        if (!(Math.Abs(latitude) <= MaxLatitude))
        {
            throw new ArgumentOutOfRangeException(nameof(latitude), latitude, "La latitudine deve essere tra -90 e 90.");
        }

        if (!(Math.Abs(longitude) <= MaxLongitude))
        {
            throw new ArgumentOutOfRangeException(nameof(longitude), longitude, "La longitudine deve essere tra -180 e 180.");
        }

        Latitude = latitude;
        Longitude = longitude;
    }

    public double Latitude { get; }

    public double Longitude { get; }

    public GeoPoint Offset(double northMeters, double eastMeters)
    {
        var parallelRadiusMeters = MeanEarthRadiusMeters * Math.Cos(double.DegreesToRadians(Latitude));

        return new GeoPoint(
            Latitude + double.RadiansToDegrees(northMeters / MeanEarthRadiusMeters),
            Longitude + double.RadiansToDegrees(eastMeters / parallelRadiusMeters));
    }

    public double DistanceTo(GeoPoint other)
    {
        var latitudeDelta = double.DegreesToRadians(other.Latitude - Latitude);
        var longitudeDelta = double.DegreesToRadians(other.Longitude - Longitude);
        var haversine = Math.Pow(Math.Sin(latitudeDelta / 2), 2)
            + Math.Cos(double.DegreesToRadians(Latitude)) * Math.Cos(double.DegreesToRadians(other.Latitude))
              * Math.Pow(Math.Sin(longitudeDelta / 2), 2);

        return 2 * MeanEarthRadiusMeters * Math.Asin(Math.Sqrt(haversine));
    }
}
