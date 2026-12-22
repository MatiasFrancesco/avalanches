using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Testcontainers.PostgreSql;
using Valanghe.Infrastructure.Ingestion;

namespace Valanghe.Api.Tests.Infrastructure;

public sealed class PostgresApiFactory : WebApplicationFactory<Program>, IAsyncLifetime
{
    public const string ConnectionStringKey = "ConnectionStrings:Valanghe";

    private const string MigrateOnStartupKey = "Database:MigrateOnStartup";
    private const string PostgresImage = "postgres:18-alpine";

    private readonly PostgreSqlContainer _container = new PostgreSqlBuilder(PostgresImage).Build();

    public async ValueTask InitializeAsync() => await _container.StartAsync();

    public override async ValueTask DisposeAsync()
    {
        await base.DisposeAsync();
        await _container.DisposeAsync();
    }

    // I test dell'API non usano lo schema e non devono interrogare le fonti reali (fair use, ripetibilità):
    // niente migrazione all'avvio e niente worker di acquisizione.
    internal static void ConfigureTestHost(IWebHostBuilder builder, string connectionString)
    {
        builder.UseEnvironment("Development");
        builder.UseSetting(ConnectionStringKey, connectionString);
        builder.UseSetting(MigrateOnStartupKey, "false");
        builder.ConfigureTestServices(services =>
            services.Remove(services.Single(service => service.ImplementationType == typeof(BulletinIngestionWorker))));
    }

    protected override void ConfigureWebHost(IWebHostBuilder builder) =>
        ConfigureTestHost(builder, _container.GetConnectionString());
}
