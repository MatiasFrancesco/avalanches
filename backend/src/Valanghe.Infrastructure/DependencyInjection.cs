using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Options;
using Npgsql;
using Valanghe.Application.Bulletins;
using Valanghe.Application.Regions;
using Valanghe.Application.Routes;
using Valanghe.Infrastructure.Ingestion;
using Valanghe.Infrastructure.Persistence;
using Valanghe.Infrastructure.Repositories;
using Valanghe.Infrastructure.Sources.EawsRegions;
using Valanghe.Infrastructure.Sources.Euregio;
using Valanghe.Infrastructure.Sources.Geoapify;
using Valanghe.Infrastructure.Sources.Mapterhorn;

namespace Valanghe.Infrastructure;

public static class DependencyInjection
{
    public const string ConnectionStringName = "Valanghe";
    public const string DatabaseHealthCheckName = "database";

    private const string MigrateOnStartupKey = "Database:MigrateOnStartup";
    private const string EuregioSection = "Sources:Euregio";
    private const string EawsRegionsSection = "Sources:EawsRegions";
    private const string GeoapifySection = "Sources:Geoapify";
    private const string TerrainSection = "Terrain";
    private const string IngestionSection = "Ingestion";
    private const string HttpUserAgentKey = "Http:UserAgent";
    private const string HttpTimeoutSecondsKey = "Http:TimeoutSeconds";

    private static readonly TimeSpan DatabaseHealthCheckTimeout = TimeSpan.FromSeconds(3);

    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        services.TryAddSingleton(TimeProvider.System);

        AddPersistence(services, configuration);
        AddHttpClientDefaults(services, configuration);
        AddBulletins(services, configuration);
        AddMicroRegions(services, configuration);
        AddTerrain(services, configuration);
        AddPlaces(services, configuration);
        AddIngestion(services, configuration);

        return services;
    }

    // Il migratore è registrato prima del worker: gli hosted service partono in ordine,
    // quindi lo schema esiste prima del primo giro di acquisizione.
    private static void AddPersistence(IServiceCollection services, IConfiguration configuration)
    {
        services.AddNpgsqlDataSource(GetRequiredConnectionString(configuration));
        services.AddDbContextFactory<ValangheDbContext>((provider, options) =>
            options.UseNpgsql(provider.GetRequiredService<NpgsqlDataSource>()));
        services.AddHealthChecks()
            .AddCheck<DatabaseHealthCheck>(DatabaseHealthCheckName, timeout: DatabaseHealthCheckTimeout);
        if (configuration.GetValue<bool>(MigrateOnStartupKey))
            services.AddHostedService<DatabaseMigrator>();
    }

    // Le fonti chiedono client identificati da uno User-Agent univoco (fair use) e con un timeout breve.
    private static void AddHttpClientDefaults(IServiceCollection services, IConfiguration configuration)
    {
        var userAgent = configuration.GetValue<string>(HttpUserAgentKey);
        var timeout = TimeSpan.FromSeconds(configuration.GetValue<int>(HttpTimeoutSecondsKey));
        services.ConfigureHttpClientDefaults(builder => builder.ConfigureHttpClient(client =>
        {
            client.DefaultRequestHeaders.UserAgent.ParseAdd(userAgent);
            client.Timeout = timeout;
        }));
    }

    private static void AddBulletins(IServiceCollection services, IConfiguration configuration)
    {
        services.Configure<EuregioOptions>(configuration.GetSection(EuregioSection));
        services.AddHttpClient<IBulletinSource, CaamlBulletinSource>();
        services.AddSingleton<IBulletinRepository, BulletinRepository>();
    }

    private static void AddMicroRegions(IServiceCollection services, IConfiguration configuration)
    {
        services.Configure<EawsRegionsOptions>(configuration.GetSection(EawsRegionsSection));
        services.AddHttpClient<IMicroRegionSource, EawsMicroRegionSource>();
        services.AddSingleton<IMicroRegionRepository, MicroRegionRepository>();
        services.AddSingleton<IMicroRegionLocator, MicroRegionLocator>();
    }

    private static void AddTerrain(IServiceCollection services, IConfiguration configuration)
    {
        services.Configure<TerrainOptions>(configuration.GetSection(TerrainSection));
        services.AddKeyedSingleton<IMemoryCache>(MapterhornTerrainModel.TileCacheKey, (provider, _) =>
            new MemoryCache(new MemoryCacheOptions
            {
                SizeLimit = provider.GetRequiredService<IOptions<TerrainOptions>>().Value.CacheSizeTiles,
            }));
        services.AddHttpClient<ITerrainModel, MapterhornTerrainModel>();
    }

    private static void AddPlaces(IServiceCollection services, IConfiguration configuration)
    {
        services.Configure<GeoapifyOptions>(configuration.GetSection(GeoapifySection));
        services.AddHttpClient<IPlaceFinder, GeoapifyPlaceFinder>();
    }

    private static void AddIngestion(IServiceCollection services, IConfiguration configuration)
    {
        services.Configure<IngestionOptions>(configuration.GetSection(IngestionSection));
        services.AddSingleton<MicroRegionIngestionService>();
        services.AddSingleton<BulletinIngestionService>();
        services.AddHostedService<BulletinIngestionWorker>();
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
