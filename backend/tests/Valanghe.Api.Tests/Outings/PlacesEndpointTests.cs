using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Valanghe.Api.ErrorHandling;
using Valanghe.Api.Tests.Infrastructure;
using Valanghe.Application.Routes;
using Valanghe.Domain.Geography;
using Valanghe.Domain.Routes;

namespace Valanghe.Api.Tests.Outings;

public sealed class PlacesEndpointTests(ApiFactory factory) : IClassFixture<ApiFactory>
{
    private const string OrtiseiSearchPath = "/api/places?text=Ortisei";
    private static readonly Place Ortisei = new("Ortisei", "Bolzano, Italia", new GeoPoint(46.5744, 11.6721));

    [Fact]
    public async Task GetPlaces_Returns200WithFoundPlaces()
    {
        using var client = CreateClient(new FakePlaceFinder(Ortisei));

        using var response = await client.GetAsync(OrtiseiSearchPath, TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        var place = Assert.Single(body.GetProperty("places").EnumerateArray());
        Assert.Equal("Ortisei", place.GetProperty("name").GetString());
        Assert.Equal("Bolzano, Italia", place.GetProperty("detail").GetString());
        Assert.Equal(46.5744, place.GetProperty("position").GetProperty("latitude").GetDouble());
        Assert.Equal(11.6721, place.GetProperty("position").GetProperty("longitude").GetDouble());
    }

    [Fact]
    public async Task GetPlaces_Returns200WithAnEmptyList_WhenNothingIsFound()
    {
        using var client = CreateClient(new FakePlaceFinder());

        using var response = await client.GetAsync(OrtiseiSearchPath, TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        Assert.Empty(body.GetProperty("places").EnumerateArray());
    }

    [Fact]
    public async Task GetPlaces_Returns400PlaceQueryTooShort_WithTwoCharacters()
    {
        using var client = CreateClient(new FakePlaceFinder(Ortisei));

        using var response = await client.GetAsync("/api/places?text=Or", TestContext.Current.CancellationToken);

        await AssertProblemAsync(response, HttpStatusCode.BadRequest, "place-query-too-short");
    }

    [Fact]
    public async Task GetPlaces_Returns400PlaceQueryTooShort_WithoutText()
    {
        using var client = CreateClient(new FakePlaceFinder(Ortisei));

        using var response = await client.GetAsync("/api/places", TestContext.Current.CancellationToken);

        await AssertProblemAsync(response, HttpStatusCode.BadRequest, "place-query-too-short");
    }

    [Fact]
    public async Task GetPlaces_Returns400PlaceQueryTooLong_Above200Characters()
    {
        using var client = CreateClient(new FakePlaceFinder(Ortisei));

        using var response = await client.GetAsync(
            $"/api/places?text={new string('a', 201)}", TestContext.Current.CancellationToken);

        await AssertProblemAsync(response, HttpStatusCode.BadRequest, "place-query-too-long");
    }

    [Fact]
    public async Task GetPlaces_Returns503PlaceSearchUnavailable_WhenTheServiceCannotBeUsed()
    {
        using var client = CreateClient(new UnavailablePlaceFinder());

        using var response = await client.GetAsync(OrtiseiSearchPath, TestContext.Current.CancellationToken);

        await AssertProblemAsync(response, HttpStatusCode.ServiceUnavailable, "place-search-unavailable");
        var body = await response.Content.ReadAsStringAsync(TestContext.Current.CancellationToken);
        Assert.DoesNotContain(UnavailablePlaceFinder.Cause, body, StringComparison.Ordinal);
    }

    [Fact]
    public async Task GetPlaces_LogsTheCause_WhenTheServiceCannotBeUsed()
    {
        var logger = new RecordingLogger<PlaceSearchUnavailableExceptionHandler>();
        using var client = factory.WithWebHostBuilder(builder => builder.ConfigureTestServices(services => services
            .AddSingleton<IPlaceFinder>(new UnavailablePlaceFinder())
            .AddSingleton<ILogger<PlaceSearchUnavailableExceptionHandler>>(logger))).CreateClient();

        using var response = await client.GetAsync(OrtiseiSearchPath, TestContext.Current.CancellationToken);

        Assert.Equal(UnavailablePlaceFinder.Cause, Assert.Single(logger.Exceptions)?.Message);
    }

    private static async Task AssertProblemAsync(
        HttpResponseMessage response, HttpStatusCode expectedStatusCode, string expectedErrorCode)
    {
        Assert.Equal(expectedStatusCode, response.StatusCode);
        Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        Assert.Equal(expectedErrorCode, problem.GetProperty("errorCode").GetString());
    }

    private HttpClient CreateClient(IPlaceFinder placeFinder) =>
        factory.WithWebHostBuilder(builder => builder.ConfigureTestServices(
            services => services.AddSingleton(placeFinder))).CreateClient();
}
