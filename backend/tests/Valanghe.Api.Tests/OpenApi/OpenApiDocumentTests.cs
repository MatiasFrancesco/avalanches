using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.Hosting;
using Valanghe.Api.Tests.Infrastructure;

namespace Valanghe.Api.Tests.OpenApi;

public sealed class OpenApiDocumentTests(ApiFactory factory) : IClassFixture<ApiFactory>
{
    private const string OpenApiDocumentPath = "/openapi/v1.json";
    private const string ScalarUiPath = "/scalar";

    [Fact]
    public async Task OpenApiDocument_IsServedInDevelopment()
    {
        using var client = factory.CreateClient();

        using var response = await client.GetAsync(OpenApiDocumentPath, TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("application/json", response.Content.Headers.ContentType?.MediaType);
    }

    [Fact]
    public async Task ScalarUi_IsServedInDevelopment()
    {
        using var client = factory.CreateClient();

        using var response = await client.GetAsync(ScalarUiPath, TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task OpenApiDocument_DescribesHealthEndpointWith200And503()
    {
        using var client = factory.CreateClient();

        var document = await client.GetFromJsonAsync<JsonElement>(OpenApiDocumentPath, TestContext.Current.CancellationToken);

        var responses = document.GetProperty("paths").GetProperty("/api/health").GetProperty("get").GetProperty("responses");
        Assert.True(responses.TryGetProperty("200", out _));
        Assert.True(responses.TryGetProperty("503", out _));
        Assert.True(document.GetProperty("components").GetProperty("schemas").TryGetProperty("HealthReportDto", out _));
    }

    [Fact]
    public async Task OpenApiDocument_DescribesOutingEndpoints()
    {
        using var client = factory.CreateClient();

        var document = await client.GetFromJsonAsync<JsonElement>(OpenApiDocumentPath, TestContext.Current.CancellationToken);

        var paths = document.GetProperty("paths");
        var outingDatesResponses = paths.GetProperty("/api/outing-dates").GetProperty("get").GetProperty("responses");
        Assert.True(outingDatesResponses.TryGetProperty("200", out _));
        var routeAssessmentResponses = paths.GetProperty("/api/route-assessments").GetProperty("post").GetProperty("responses");
        Assert.True(routeAssessmentResponses.TryGetProperty("200", out _));
        var badRequest = routeAssessmentResponses.GetProperty("400");
        Assert.True(badRequest.GetProperty("content").TryGetProperty("application/problem+json", out _));
    }

    [Fact]
    public async Task OpenApiDocument_DescribesPlacesEndpointWithItsErrors()
    {
        using var client = factory.CreateClient();

        var document = await client.GetFromJsonAsync<JsonElement>(OpenApiDocumentPath, TestContext.Current.CancellationToken);

        var responses = document.GetProperty("paths").GetProperty("/api/places").GetProperty("get").GetProperty("responses");
        Assert.True(responses.TryGetProperty("200", out _));
        Assert.All(
            ["400", "503"],
            statusCode => Assert.True(
                responses.TryGetProperty(statusCode, out var response)
                && response.GetProperty("content").TryGetProperty("application/problem+json", out _)));
    }

    [Fact]
    public async Task OpenApiDocument_DescribesEnumsAsCamelCaseStrings()
    {
        using var client = factory.CreateClient();

        var document = await client.GetFromJsonAsync<JsonElement>(OpenApiDocumentPath, TestContext.Current.CancellationToken);

        var equipmentItem = document.GetProperty("components").GetProperty("schemas").GetProperty("EquipmentItem");
        Assert.Equal("string", equipmentItem.GetProperty("type").GetString());
        Assert.Equal(
            ["avalancheTransceiver", "shovel", "probe", "airbagPack", "helmet", "headlamp"],
            equipmentItem.GetProperty("enum").EnumerateArray().Select(value => value.GetString()));
    }

    [Fact]
    public async Task OpenApiDocument_IsNotServedInProduction()
    {
        using var productionFactory = factory.WithWebHostBuilder(builder => builder.UseEnvironment(Environments.Production));
        using var client = productionFactory.CreateClient();

        using var response = await client.GetAsync(OpenApiDocumentPath, TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }
}
