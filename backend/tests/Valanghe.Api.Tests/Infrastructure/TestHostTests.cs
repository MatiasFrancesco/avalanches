using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Valanghe.Infrastructure.Ingestion;

namespace Valanghe.Api.Tests.Infrastructure;

// I test dell'API non devono interrogare le fonti reali né un database locale (fair use, ripetibilità).
public sealed class TestHostTests(ApiFactory factory) : IClassFixture<ApiFactory>
{
    [Fact]
    public void TestHost_DoesNotRunIngestionWorker()
    {
        var hostedServices = factory.Services.GetServices<IHostedService>();

        Assert.DoesNotContain(hostedServices, service => service is BulletinIngestionWorker);
    }
}

public sealed class PostgresTestHostTests(PostgresApiFactory factory) : IClassFixture<PostgresApiFactory>
{
    [Fact]
    public void TestHost_DoesNotRunIngestionWorker()
    {
        var hostedServices = factory.Services.GetServices<IHostedService>();

        Assert.DoesNotContain(hostedServices, service => service is BulletinIngestionWorker);
    }
}
