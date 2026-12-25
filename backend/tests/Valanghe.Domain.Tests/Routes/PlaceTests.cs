using Valanghe.Domain.Geography;
using Valanghe.Domain.Routes;

namespace Valanghe.Domain.Tests.Routes;

public class PlaceTests
{
    [Theory]
    [InlineData("")]
    [InlineData("  ")]
    public void Constructor_Throws_WithoutAName(string name)
    {
        Assert.Throws<ArgumentException>(() => new Place(name, "Bolzano, Italia", new GeoPoint(46.5744, 11.6721)));
    }
}
