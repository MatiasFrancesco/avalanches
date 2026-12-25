using Valanghe.Application.Routes;
using Valanghe.Domain.Geography;
using Valanghe.Domain.Routes;

namespace Valanghe.Application.Tests.Routes;

public class PlaceSearchServiceTests
{
    private static readonly Place Ortisei = new("Ortisei", "Bolzano, Italia", new GeoPoint(46.5744, 11.6721));
    private static readonly Place OrtiseiStation = new("Ortisei Seceda", "Ortisei, Italia", new GeoPoint(46.5765, 11.6745));

    [Fact]
    public async Task SearchAsync_ReturnsFoundPlacesInTheReceivedOrder()
    {
        var finder = new FakePlaceFinder(Ortisei, OrtiseiStation);

        var places = await new PlaceSearchService(finder).SearchAsync("Ortisei", TestContext.Current.CancellationToken);

        Assert.Equal([Ortisei, OrtiseiStation], places);
    }

    [Fact]
    public async Task SearchAsync_AsksForTheTrimmedText()
    {
        var finder = new FakePlaceFinder();

        await new PlaceSearchService(finder).SearchAsync(" Ortisei ", TestContext.Current.CancellationToken);

        Assert.Equal([new PlaceQuery("Ortisei")], finder.ReceivedQueries);
    }

    [Fact]
    public async Task SearchAsync_DoesNotAskTheFinder_WhenTheTextIsNotValid()
    {
        var finder = new FakePlaceFinder(Ortisei);

        await Assert.ThrowsAsync<PlaceQueryValidationException>(
            () => new PlaceSearchService(finder).SearchAsync("Or", TestContext.Current.CancellationToken));

        Assert.Empty(finder.ReceivedQueries);
    }
}
