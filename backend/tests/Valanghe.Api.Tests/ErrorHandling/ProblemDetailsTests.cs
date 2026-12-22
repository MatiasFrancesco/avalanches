using System.Net;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Valanghe.Api.Tests.Infrastructure;

namespace Valanghe.Api.Tests.ErrorHandling;

public sealed class ProblemDetailsTests(ApiFactory factory) : IClassFixture<ApiFactory>
{
    private const string ProblemJsonMediaType = "application/problem+json";

    [Fact]
    public async Task GetUnknownRoute_Returns404AsProblemDetails()
    {
        var client = factory.CreateClient();

        var response = await client.GetAsync("/api/does-not-exist", TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Equal(ProblemJsonMediaType, response.Content.Headers.ContentType?.MediaType);
    }

    [Fact]
    public async Task UnhandledException_Returns500AsProblemDetailsWithoutStackTrace()
    {
        var client = factory
            .WithWebHostBuilder(builder => builder.ConfigureServices(services =>
                services.AddControllers().AddApplicationPart(typeof(ThrowingController).Assembly)))
            .CreateClient();

        var response = await client.GetAsync(ThrowingController.Route, TestContext.Current.CancellationToken);
        var body = await response.Content.ReadAsStringAsync(TestContext.Current.CancellationToken);

        Assert.Equal(HttpStatusCode.InternalServerError, response.StatusCode);
        Assert.Equal(ProblemJsonMediaType, response.Content.Headers.ContentType?.MediaType);
        Assert.DoesNotContain(ThrowingController.SecretMessage, body, StringComparison.Ordinal);
        Assert.DoesNotContain(nameof(ThrowingController.Throw), body, StringComparison.Ordinal);
    }
}
