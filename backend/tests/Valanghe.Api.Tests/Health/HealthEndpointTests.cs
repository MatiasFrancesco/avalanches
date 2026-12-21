using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Time.Testing;
using Valanghe.Api.Tests.Infrastructure;

namespace Valanghe.Api.Tests.Health;

public sealed class HealthEndpointTests(PostgresApiFactory factory) : IClassFixture<PostgresApiFactory>
{
    private const string HealthPath = "/api/health";
    private const string DatabaseComponentName = "database";
    private const string UnreachableConnectionString =
        "Host=localhost;Port=1;Database=valanghe;Username=valanghe;Password=unused;Timeout=1";

    [Fact]
    public async Task GetHealth_Returns200AndHealthy_WhenDatabaseIsReachable()
    {
        using var client = factory.CreateClient();

        using var response = await client.GetAsync(HealthPath, TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        await AssertOverallAndDatabaseStatusAsync(response, "healthy");
    }

    [Fact]
    public async Task GetHealth_Returns503AndUnhealthy_WhenDatabaseIsUnreachable()
    {
        using var unreachableFactory = factory.WithWebHostBuilder(builder =>
            builder.UseSetting(PostgresApiFactory.ConnectionStringKey, UnreachableConnectionString));
        using var client = unreachableFactory.CreateClient();

        using var response = await client.GetAsync(HealthPath, TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.ServiceUnavailable, response.StatusCode);
        await AssertOverallAndDatabaseStatusAsync(response, "unhealthy");
    }

    [Fact]
    public async Task GetHealth_ReportsCheckedAtFromInjectedTimeProvider()
    {
        var fixedInstant = new DateTimeOffset(2026, 1, 15, 8, 30, 0, TimeSpan.Zero);
        using var fakeTimeFactory = factory.WithWebHostBuilder(builder =>
            builder.ConfigureTestServices(services =>
                services.AddSingleton<TimeProvider>(new FakeTimeProvider(fixedInstant))));
        using var client = fakeTimeFactory.CreateClient();

        using var response = await client.GetAsync(HealthPath, TestContext.Current.CancellationToken);

        var report = await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        Assert.True(report.TryGetProperty("checkedAt", out var checkedAtProperty));
        var checkedAt = checkedAtProperty.GetDateTimeOffset();
        Assert.Equal(fixedInstant, checkedAt);
        Assert.Equal(TimeSpan.Zero, checkedAt.Offset);
    }

    [Fact]
    public async Task GetHealth_ExposesOnlyContractFields()
    {
        using var client = factory.CreateClient();

        using var response = await client.GetAsync(HealthPath, TestContext.Current.CancellationToken);

        var report = await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        Assert.Equal(["status", "checkedAt", "components"], PropertyNames(report));
        Assert.All(
            report.GetProperty("components").EnumerateArray(),
            component => Assert.Equal(["name", "status"], PropertyNames(component)));
    }

    private static string[] PropertyNames(JsonElement element) =>
        element.EnumerateObject().Select(property => property.Name).ToArray();

    private static async Task AssertOverallAndDatabaseStatusAsync(HttpResponseMessage response, string expectedStatus)
    {
        var report = await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        Assert.Equal(expectedStatus, report.GetProperty("status").GetString());

        var database = Assert.Single(
            report.GetProperty("components").EnumerateArray(),
            component => component.GetProperty("name").GetString() == DatabaseComponentName);
        Assert.Equal(expectedStatus, database.GetProperty("status").GetString());
    }
}
