using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Valanghe.Infrastructure.Persistence;

namespace Valanghe.Infrastructure;

public static class DependencyInjection
{
    public const string ConnectionStringName = "Valanghe";
    public const string DatabaseHealthCheckName = "database";

    private static readonly TimeSpan DatabaseHealthCheckTimeout = TimeSpan.FromSeconds(3);

    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        services.AddNpgsqlDataSource(GetRequiredConnectionString(configuration));
        services.AddHealthChecks()
            .AddCheck<DatabaseHealthCheck>(DatabaseHealthCheckName, timeout: DatabaseHealthCheckTimeout);

        return services;
    }

    private static string GetRequiredConnectionString(IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString(ConnectionStringName);
        if (string.IsNullOrWhiteSpace(connectionString))
        {
            throw new InvalidOperationException(
                $"Missing connection string 'ConnectionStrings:{ConnectionStringName}'.");
        }

        return connectionString;
    }
}
