using Valanghe.Domain.Routes;

namespace Valanghe.Domain.Tests.Routes;

public class PlaceQueryTests
{
    [Fact]
    public void Constructor_TrimsOuterSpaces()
    {
        var query = new PlaceQuery("  Ortisei ");

        Assert.Equal("Ortisei", query.Text);
    }

    [Fact]
    public void Constructor_ThrowsPlaceQueryTooShort_WithFewerThanThreeCharactersAfterTrimming()
    {
        var exception = Assert.Throws<PlaceQueryValidationException>(() => new PlaceQuery(" Or "));

        Assert.Equal("place-query-too-short", exception.ErrorCode);
    }

    [Fact]
    public void Constructor_ThrowsPlaceQueryTooLong_WithMoreThanTwoHundredCharacters()
    {
        var exception = Assert.Throws<PlaceQueryValidationException>(() => new PlaceQuery(new string('a', 201)));

        Assert.Equal("place-query-too-long", exception.ErrorCode);
    }
}
