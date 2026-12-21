using Microsoft.Extensions.Diagnostics.HealthChecks;
using Npgsql;
using Valanghe.Infrastructure.Persistence;

namespace Valanghe.Infrastructure.Tests.Persistence;

[Collection(PostgresContainerFixture.CollectionName)]
public sealed class DatabaseHealthCheckTests(PostgresContainerFixture postgres)
{
    private const string UnreachableConnectionString =
        "Host=localhost;Port=1;Database=valanghe;Username=valanghe;Password=unused;Timeout=1";

    [Fact]
    public async Task CheckHealthAsync_ReturnsHealthy_WhenDatabaseIsReachable()
    {
        var result = await CheckHealthAsync(postgres.ConnectionString);

        Assert.Equal(HealthStatus.Healthy, result.Status);
    }

    [Fact]
    public async Task CheckHealthAsync_ReturnsUnhealthy_WhenDatabaseIsUnreachable()
    {
        var result = await CheckHealthAsync(UnreachableConnectionString);

        Assert.Equal(HealthStatus.Unhealthy, result.Status);
    }

    private static async Task<HealthCheckResult> CheckHealthAsync(string connectionString)
    {
        await using var dataSource = NpgsqlDataSource.Create(connectionString);
        var healthCheck = new DatabaseHealthCheck(dataSource);

        return await healthCheck.CheckHealthAsync(new HealthCheckContext(), TestContext.Current.CancellationToken);
    }
}
