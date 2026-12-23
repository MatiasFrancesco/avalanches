using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Time.Testing;
using Valanghe.Api.Tests.Infrastructure;
using Valanghe.Application.Bulletins;
using Valanghe.Application.Regions;
using Valanghe.Application.Routes;
using Valanghe.Domain.Geography;

namespace Valanghe.Api.Tests.Outings;

public sealed class RouteAssessmentsEndpointTests(ApiFactory factory) : IClassFixture<ApiFactory>
{
    private const string RouteAssessmentsPath = "/api/route-assessments";
    private const double MetersTolerance = 0.5;
    private static readonly DateOnly Today = new(2026, 12, 22);
    private static readonly DateTimeOffset Now = new(2026, 12, 22, 9, 0, 0, TimeSpan.Zero);

    private readonly InMemoryBulletinRepository _bulletins = new();

    [Fact]
    public async Task PostRouteAssessment_Returns200WithClassifiedSegments()
    {
        var cancellationToken = TestContext.Current.CancellationToken;
        await _bulletins.SaveAsync(ApiBulletins.WindSlabAbove2200(Today), cancellationToken);
        using var client = CreateClient();

        using var response = await client.PostAsJsonAsync(
            RouteAssessmentsPath, RequestFor(Today, ApiTerrains.Start, ApiTerrains.End), cancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var assessment = await response.Content.ReadFromJsonAsync<JsonElement>(cancellationToken);
        Assert.Equal("2026-12-22", assessment.GetProperty("outingDate").GetString());
        Assert.Equal("https://avalanche.report/bulletin/2026-12-22", assessment.GetProperty("bulletin").GetProperty("sourceUrl").GetString());
        var segments = assessment.GetProperty("segments");
        Assert.Equal(["critical", "noMatch"], segments.EnumerateArray().Select(segment => segment.GetProperty("level").GetString()));
        AssertCriticalSlopeSegment(segments[0]);
        AssertSummary(assessment.GetProperty("summary"));
        Assert.Equal(
            ["Servizio valanghe della Provincia autonoma di Bolzano", ApiTerrains.TerrainAttribution],
            assessment.GetProperty("attributions").EnumerateArray().Select(attribution => attribution.GetString()));
    }

    [Fact]
    public async Task PostRouteAssessment_IncludesEquipment()
    {
        var cancellationToken = TestContext.Current.CancellationToken;
        await _bulletins.SaveAsync(ApiBulletins.WindSlabAbove2200(Today), cancellationToken);
        using var client = CreateClient();

        using var response = await client.PostAsJsonAsync(
            RouteAssessmentsPath, RequestFor(Today, ApiTerrains.Start, ApiTerrains.End), cancellationToken);

        var equipment = (await response.Content.ReadFromJsonAsync<JsonElement>(cancellationToken)).GetProperty("equipment");
        Assert.Equal(
            ["avalancheTransceiver", "shovel", "probe"],
            equipment.GetProperty("mandatory").EnumerateArray().Select(item => item.GetString()));
        var suggestions = equipment.GetProperty("suggestions").EnumerateArray().ToList();
        Assert.Equal(["airbagPack", "helmet"], suggestions.Select(suggestion => suggestion.GetProperty("item").GetString()));
        Assert.All(
            suggestions,
            suggestion => Assert.Equal(
                ["windSlab"],
                suggestion.GetProperty("motivatedBy").EnumerateArray().Select(problem => problem.GetString())));
        Assert.Empty(equipment.GetProperty("advice").EnumerateArray());
        Assert.False(equipment.GetProperty("ignoresUnavailableSegments").GetBoolean());
    }

    [Fact]
    public async Task PostRouteAssessment_Returns400RouteTooShort_WithASinglePoint()
    {
        using var client = CreateClient();

        using var response = await client.PostAsJsonAsync(
            RouteAssessmentsPath, RequestFor(Today, ApiTerrains.Start), TestContext.Current.CancellationToken);

        await AssertValidationProblemAsync(response, "route-too-short");
    }

    [Fact]
    public async Task PostRouteAssessment_Returns400RouteTooLong_Above30Kilometers()
    {
        using var client = CreateClient();
        var farEnd = ApiTerrains.Start.Offset(northMeters: 31_000, eastMeters: 0);

        using var response = await client.PostAsJsonAsync(
            RouteAssessmentsPath, RequestFor(Today, ApiTerrains.Start, farEnd), TestContext.Current.CancellationToken);

        await AssertValidationProblemAsync(response, "route-too-long");
    }

    [Fact]
    public async Task PostRouteAssessment_Returns400OutingDateNotAllowed_TheDayAfterTomorrow()
    {
        using var client = CreateClient();

        using var response = await client.PostAsJsonAsync(
            RouteAssessmentsPath, RequestFor(Today.AddDays(2), ApiTerrains.Start, ApiTerrains.End), TestContext.Current.CancellationToken);

        await AssertValidationProblemAsync(response, "outing-date-not-allowed");
    }

    [Fact]
    public async Task PostRouteAssessment_Returns400InvalidCoordinates_WithLatitudeOutOfRange()
    {
        using var client = CreateClient();
        var request = new
        {
            outingDate = Today,
            points = new[] { new { latitude = 91.0, longitude = 11.3 }, new { latitude = 46.5, longitude = 11.3 } },
        };

        using var response = await client.PostAsJsonAsync(RouteAssessmentsPath, request, TestContext.Current.CancellationToken);

        await AssertValidationProblemAsync(response, "invalid-coordinates");
    }

    private static async Task AssertValidationProblemAsync(HttpResponseMessage response, string expectedErrorCode)
    {
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        Assert.Equal(expectedErrorCode, problem.GetProperty("errorCode").GetString());
    }

    private static void AssertCriticalSlopeSegment(JsonElement segment)
    {
        Assert.Equal(0, segment.GetProperty("index").GetInt32());
        Assert.Equal(ApiTerrains.Start.Latitude, segment.GetProperty("start").GetProperty("latitude").GetDouble());
        Assert.Equal(ApiTerrains.Start.Longitude, segment.GetProperty("start").GetProperty("longitude").GetDouble());
        Assert.True(segment.GetProperty("end").TryGetProperty("latitude", out _));
        Assert.Equal(0, segment.GetProperty("distanceFromStartMeters").GetDouble(), MetersTolerance);
        Assert.Equal(40, segment.GetProperty("lengthMeters").GetDouble(), MetersTolerance);
        Assert.Equal("IT-32-BZ-01", segment.GetProperty("regionId").GetString());
        Assert.Equal("Gruppo di Tessa", segment.GetProperty("regionName").GetString());
        var terrain = segment.GetProperty("terrain");
        Assert.Equal(2400, terrain.GetProperty("elevationMeters").GetDouble(), MetersTolerance);
        Assert.Equal(35, terrain.GetProperty("slopeDegrees").GetDouble(), tolerance: 0.5);
        Assert.Equal("N", terrain.GetProperty("aspect").GetString());
        Assert.Equal(3, segment.GetProperty("dangerLevel").GetProperty("value").GetInt32());
        Assert.Equal("marcato", segment.GetProperty("dangerLevel").GetProperty("label").GetString());
        Assert.Equal("allDay", segment.GetProperty("dangerLevelPeriod").GetString());
        var windSlab = Assert.Single(segment.GetProperty("matchedProblems").EnumerateArray());
        Assert.Equal("windSlab", windSlab.GetProperty("type").GetString());
        Assert.Equal(["N", "NE", "E"], windSlab.GetProperty("aspects").EnumerateArray().Select(aspect => aspect.GetString()));
        Assert.Equal(2200, windSlab.GetProperty("elevation").GetProperty("lower").GetInt32());
        Assert.Equal(JsonValueKind.Null, windSlab.GetProperty("elevation").GetProperty("upper").ValueKind);
        Assert.Equal("allDay", windSlab.GetProperty("period").GetString());
        Assert.False(segment.GetProperty("dangerVariesDuringDay").GetBoolean());
        Assert.False(segment.GetProperty("usesTreelineEstimate").GetBoolean());
        Assert.False(segment.GetProperty("isDiffuseHighDanger").GetBoolean());
        Assert.Equal(JsonValueKind.Null, segment.GetProperty("unavailabilityReason").ValueKind);
    }

    private static void AssertSummary(JsonElement summary)
    {
        Assert.Equal(80, summary.GetProperty("lengthMeters").GetDouble(), MetersTolerance);
        Assert.Equal(0, summary.GetProperty("ascentMeters").GetDouble(), MetersTolerance);
        Assert.Equal(2400, summary.GetProperty("maxElevationMeters").GetDouble(), MetersTolerance);
        Assert.Equal(3, summary.GetProperty("highestDangerLevel").GetProperty("value").GetInt32());
        var counts = summary.GetProperty("countsByLevel");
        Assert.Equal(1, counts.GetProperty("critical").GetInt32());
        Assert.Equal(0, counts.GetProperty("toEvaluate").GetInt32());
        Assert.Equal(1, counts.GetProperty("noMatch").GetInt32());
        Assert.Equal(0, counts.GetProperty("dataUnavailable").GetInt32());
    }

    private static object RequestFor(DateOnly outingDate, params GeoPoint[] points) =>
        new
        {
            outingDate,
            points = points.Select(point => new { latitude = point.Latitude, longitude = point.Longitude }),
        };

    private HttpClient CreateClient() =>
        factory.WithWebHostBuilder(builder => builder.ConfigureTestServices(services =>
        {
            services.AddSingleton<IBulletinRepository>(_bulletins);
            services.AddSingleton<IMicroRegionLocator>(new TessaLocator());
            services.AddSingleton<ITerrainModel>(new ApiTerrains());
            services.AddSingleton<TimeProvider>(new FakeTimeProvider(Now));
        })).CreateClient();
}
