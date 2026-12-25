using System.Net;
using Microsoft.Extensions.Options;
using Valanghe.Application.Routes;
using Valanghe.Domain.Geography;
using Valanghe.Domain.Routes;
using Valanghe.Infrastructure.Sources.Geoapify;

namespace Valanghe.Infrastructure.Tests.Sources.Geoapify;

public class GeoapifyPlaceFinderTests
{
    private const string NoResults = """{ "results": [] }""";

    [Fact]
    public async Task FindAsync_AsksForPlacesInItalianPreferringTheBulletinArea()
    {
        var handler = new StubHttpMessageHandler(HttpStatusCode.OK, NoResults);

        await FinderUsing(handler).FindAsync(new PlaceQuery("Rifugio Puez & co"), TestContext.Current.CancellationToken);

        Assert.Equal(
            "https://api.example.test/v1/geocode/autocomplete?text=Rifugio%20Puez%20%26%20co&lang=it&limit=5&format=json"
            + "&bias=rect%3A10.0%2C45.6%2C13.0%2C47.8&apiKey=test-key",
            Assert.Single(handler.RequestedUris).AbsoluteUri);
    }

    [Fact]
    public async Task FindAsync_TranslatesResultsKeepingTheirOrder()
    {
        var handler = new StubHttpMessageHandler(HttpStatusCode.OK, """
            {
              "results": [
                { "name": "Ortisei", "address_line1": "Ortisei", "address_line2": "Bolzano, Italia", "lat": 46.5744, "lon": 11.6721 },
                { "name": "Rifugio Puez", "address_line1": "Rifugio Puez", "address_line2": "Corvara, Italia", "lat": 46.5867, "lon": 11.8206 }
              ]
            }
            """);

        var places = await FinderUsing(handler).FindAsync(new PlaceQuery("Ortisei"), TestContext.Current.CancellationToken);

        Assert.Equal(
            [
                new Place("Ortisei", "Bolzano, Italia", new GeoPoint(46.5744, 11.6721)),
                new Place("Rifugio Puez", "Corvara, Italia", new GeoPoint(46.5867, 11.8206)),
            ],
            places);
    }

    [Fact]
    public async Task FindAsync_NamesAnAddressByItsFirstLine_WhenItHasNoName()
    {
        var handler = new StubHttpMessageHandler(HttpStatusCode.OK, """
            {
              "results": [
                { "address_line1": "Via Rezia 1", "address_line2": "39046 Ortisei, Italia", "lat": 46.5744, "lon": 11.6721 }
              ]
            }
            """);

        var places = await FinderUsing(handler).FindAsync(new PlaceQuery("Via Rezia 1"), TestContext.Current.CancellationToken);

        Assert.Equal([new Place("Via Rezia 1", "39046 Ortisei, Italia", new GeoPoint(46.5744, 11.6721))], places);
    }

    [Fact]
    public async Task FindAsync_DiscardsAResultWithoutANameOrAnAddress()
    {
        var handler = new StubHttpMessageHandler(
            HttpStatusCode.OK,
            """{ "results": [ { "address_line2": "Bolzano, Italia", "lat": 46.5744, "lon": 11.6721 } ] }""");

        var places = await FinderUsing(handler).FindAsync(new PlaceQuery("Ortisei"), TestContext.Current.CancellationToken);

        Assert.Empty(places);
    }

    [Fact]
    public async Task FindAsync_DiscardsAResultWithoutAPosition()
    {
        var handler = new StubHttpMessageHandler(
            HttpStatusCode.OK,
            """{ "results": [ { "name": "Ortisei", "address_line2": "Bolzano, Italia" } ] }""");

        var places = await FinderUsing(handler).FindAsync(new PlaceQuery("Ortisei"), TestContext.Current.CancellationToken);

        Assert.Empty(places);
    }

    [Theory]
    [InlineData("96.5", "11.6")]
    [InlineData("46.5", "181.6")]
    public async Task FindAsync_DiscardsAResultOutsideTheValidCoordinates(string latitude, string longitude)
    {
        var handler = new StubHttpMessageHandler(
            HttpStatusCode.OK,
            $$"""{ "results": [ { "name": "Ortisei", "address_line2": "Italia", "lat": {{latitude}}, "lon": {{longitude}} } ] }""");

        var places = await FinderUsing(handler).FindAsync(new PlaceQuery("Ortisei"), TestContext.Current.CancellationToken);

        Assert.Empty(places);
    }

    [Fact]
    public async Task FindAsync_LeavesTheDetailEmpty_WhenTheServiceDoesNotGiveIt()
    {
        var handler = new StubHttpMessageHandler(
            HttpStatusCode.OK, """{ "results": [ { "name": "Ortisei", "lat": 46.5744, "lon": 11.6721 } ] }""");

        var places = await FinderUsing(handler).FindAsync(new PlaceQuery("Ortisei"), TestContext.Current.CancellationToken);

        Assert.Equal(string.Empty, Assert.Single(places).Detail);
    }

    [Fact]
    public async Task FindAsync_ThrowsPlaceSearchUnavailable_WhenTheServiceIsUnreachable()
    {
        var finder = FinderUsing(new UnreachableHttpMessageHandler());

        await Assert.ThrowsAsync<PlaceSearchUnavailableException>(
            () => finder.FindAsync(new PlaceQuery("Ortisei"), TestContext.Current.CancellationToken));
    }

    [Fact]
    public async Task FindAsync_ThrowsPlaceSearchUnavailable_WhenTheRequestTimesOut()
    {
        var finder = FinderUsing(new TimingOutHttpMessageHandler());

        await Assert.ThrowsAsync<PlaceSearchUnavailableException>(
            () => finder.FindAsync(new PlaceQuery("Ortisei"), TestContext.Current.CancellationToken));
    }

    [Fact]
    public async Task FindAsync_ThrowsPlaceSearchUnavailable_OnInvalidJson()
    {
        var finder = FinderUsing(new StubHttpMessageHandler(HttpStatusCode.OK, "<html>"));

        await Assert.ThrowsAsync<PlaceSearchUnavailableException>(
            () => finder.FindAsync(new PlaceQuery("Ortisei"), TestContext.Current.CancellationToken));
    }

    [Fact]
    public async Task FindAsync_ThrowsPlaceSearchUnavailable_WhenTheAnswerHasNoResultList()
    {
        var finder = FinderUsing(new StubHttpMessageHandler(HttpStatusCode.OK, "{}"));

        await Assert.ThrowsAsync<PlaceSearchUnavailableException>(
            () => finder.FindAsync(new PlaceQuery("Ortisei"), TestContext.Current.CancellationToken));
    }

    [Fact]
    public async Task FindAsync_ThrowsPlaceSearchUnavailableWithoutCallingTheService_WhenTheKeyIsMissing()
    {
        var handler = new StubHttpMessageHandler(HttpStatusCode.OK, NoResults);

        await Assert.ThrowsAsync<PlaceSearchUnavailableException>(
            () => FinderUsing(handler, apiKey: "").FindAsync(new PlaceQuery("Ortisei"), TestContext.Current.CancellationToken));

        Assert.Empty(handler.RequestedUris);
    }

    [Theory]
    [InlineData(HttpStatusCode.Unauthorized)]
    [InlineData(HttpStatusCode.TooManyRequests)]
    [InlineData(HttpStatusCode.InternalServerError)]
    public async Task FindAsync_ThrowsPlaceSearchUnavailableWithoutRevealingTheKey_WhenTheRequestIsRefused(HttpStatusCode statusCode)
    {
        var finder = FinderUsing(new StubHttpMessageHandler(statusCode));

        var exception = await Assert.ThrowsAsync<PlaceSearchUnavailableException>(
            () => finder.FindAsync(new PlaceQuery("Ortisei"), TestContext.Current.CancellationToken));

        Assert.DoesNotContain("test-key", exception.ToString(), StringComparison.Ordinal);
    }

    private static GeoapifyPlaceFinder FinderUsing(HttpMessageHandler handler, string apiKey = "test-key") =>
        new(new HttpClient(handler), Options.Create(new GeoapifyOptions
        {
            BaseUrl = new Uri("https://api.example.test/v1/"),
            ApiKey = apiKey,
            Language = "it",
            ResultLimit = 5,
            PreferredArea = "10.0,45.6,13.0,47.8",
        }));
}
