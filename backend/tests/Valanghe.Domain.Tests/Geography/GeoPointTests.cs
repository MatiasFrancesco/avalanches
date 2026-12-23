using Valanghe.Domain.Geography;

namespace Valanghe.Domain.Tests.Geography;

public class GeoPointTests
{
    [Theory]
    [InlineData(90.1)]
    [InlineData(-90.1)]
    [InlineData(double.NaN)]
    public void Constructor_Throws_WhenLatitudeIsOutOfRange(double latitude)
    {
        Assert.Throws<ArgumentOutOfRangeException>(() => new GeoPoint(latitude, 11.0));
    }

    [Theory]
    [InlineData(180.1)]
    [InlineData(-180.1)]
    [InlineData(double.NaN)]
    public void Constructor_Throws_WhenLongitudeIsOutOfRange(double longitude)
    {
        Assert.Throws<ArgumentOutOfRangeException>(() => new GeoPoint(46.0, longitude));
    }

    [Fact]
    public void DistanceTo_ReturnsHaversineMeters()
    {
        var south = new GeoPoint(46.0, 11.0);
        var north = new GeoPoint(47.0, 11.0);

        Assert.Equal(111_194.9, south.DistanceTo(north), tolerance: 0.1);
    }

    [Fact]
    public void Offset_MovesNorthByMeters()
    {
        var origin = new GeoPoint(46.0, 11.0);

        var moved = origin.Offset(northMeters: 10, eastMeters: 0);

        Assert.Equal(origin.Longitude, moved.Longitude);
        Assert.Equal(10, origin.DistanceTo(moved), tolerance: 0.01);
    }

    [Fact]
    public void Offset_MovesEastByMeters()
    {
        var origin = new GeoPoint(46.0, 11.0);

        var moved = origin.Offset(northMeters: 0, eastMeters: 10);

        Assert.Equal(origin.Latitude, moved.Latitude);
        Assert.Equal(10, origin.DistanceTo(moved), tolerance: 0.01);
    }
}
