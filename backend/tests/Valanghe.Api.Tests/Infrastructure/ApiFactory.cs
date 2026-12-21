using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;

namespace Valanghe.Api.Tests.Infrastructure;

/// <summary>Host without a database: the connection string is only needed to start the app.</summary>
public sealed class ApiFactory : WebApplicationFactory<Program>
{
    private const string UnusedConnectionString = "Host=localhost;Database=valanghe;Username=valanghe;Password=unused";

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Development");
        builder.UseSetting(PostgresApiFactory.ConnectionStringKey, UnusedConnectionString);
    }
}
