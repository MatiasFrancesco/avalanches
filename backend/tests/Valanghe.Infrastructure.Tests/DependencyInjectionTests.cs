using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Diagnostics.HealthChecks;
using Microsoft.Extensions.Options;

namespace Valanghe.Infrastructure.Tests;

public sealed class DependencyInjectionTests
{
    private const string ConnectionString = "Host=localhost;Database=valanghe;Username=valanghe;Password=unused";

    [Fact]
    public void AddInfrastructure_RegistersDatabaseHealthCheckWithThreeSecondTimeout()
    {
        var configuration = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?> { ["ConnectionStrings:Valanghe"] = ConnectionString })
            .Build();
        var services = new ServiceCollection();

        services.AddInfrastructure(configuration);

        using var provider = services.BuildServiceProvider();
        var options = provider.GetRequiredService<IOptions<HealthCheckServiceOptions>>().Value;
        var registration = Assert.Single(options.Registrations, registration => registration.Name == "database");
        Assert.Equal(TimeSpan.FromSeconds(3), registration.Timeout);
    }

    [Fact]
    public void AddInfrastructure_Throws_WhenConnectionStringIsMissing()
    {
        var emptyConfiguration = new ConfigurationBuilder().Build();
        var services = new ServiceCollection();

        var exception = Assert.Throws<InvalidOperationException>(() => services.AddInfrastructure(emptyConfiguration));

        Assert.Contains("ConnectionStrings:Valanghe", exception.Message, StringComparison.Ordinal);
    }
}
