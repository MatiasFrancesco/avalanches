using System.Net;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Diagnostics.HealthChecks;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Valanghe.Infrastructure.Ingestion;
using Valanghe.Infrastructure.Persistence;
using Valanghe.Application.Bulletins;
using Valanghe.Application.Regions;
using Valanghe.Application.Routes;
using Valanghe.Domain.Routes;
using Valanghe.Infrastructure.Tests.Sources;
using Valanghe.Infrastructure.Tests.Sources.Mapterhorn;
using Valanghe.Infrastructure.Repositories;
using Valanghe.Infrastructure.Sources.EawsRegions;
using Valanghe.Infrastructure.Sources.Euregio;
using Valanghe.Infrastructure.Sources.Mapterhorn;

namespace Valanghe.Infrastructure.Tests;

public sealed class DependencyInjectionTests
{
    private const string ConnectionString = "Host=localhost;Database=valanghe;Username=valanghe;Password=unused";
    private const string GeoapifyKey = "test-key";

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

    [Fact]
    public void AddInfrastructure_RegistersBulletinAndRegionPorts()
    {
        var services = new ServiceCollection();

        services.AddInfrastructure(CompleteConfiguration());

        using var provider = services.BuildServiceProvider();
        Assert.IsType<CaamlBulletinSource>(provider.GetRequiredService<IBulletinSource>());
        Assert.IsType<BulletinRepository>(provider.GetRequiredService<IBulletinRepository>());
        Assert.IsType<EawsMicroRegionSource>(provider.GetRequiredService<IMicroRegionSource>());
        Assert.IsType<MicroRegionRepository>(provider.GetRequiredService<IMicroRegionRepository>());
        Assert.IsType<MicroRegionLocator>(provider.GetRequiredService<IMicroRegionLocator>());
    }

    [Fact]
    public void AddInfrastructure_RegistersTerrainModel()
    {
        var services = new ServiceCollection();

        services.AddInfrastructure(CompleteConfiguration());

        using var provider = services.BuildServiceProvider();
        Assert.IsType<MapterhornTerrainModel>(provider.GetRequiredService<ITerrainModel>());
    }

    [Fact]
    public async Task AddInfrastructure_LimitsTerrainTileCacheToConfiguredSize()
    {
        using var tileServer = new FakeTileServer();
        tileServer.Serve(TestTiles.WesternTileUri, TerrariumImages.Uniform(2400, TestTiles.SizePixels));
        tileServer.Serve(TestTiles.EasternTileUri, TerrariumImages.Uniform(1800, TestTiles.SizePixels));
        var services = new ServiceCollection();
        services.AddInfrastructure(ConfigurationWith(("Terrain:CacheSizeTiles", "1")));
        services.AddHttpClient<ITerrainModel, MapterhornTerrainModel>().ConfigurePrimaryHttpMessageHandler(() => tileServer);
        await using var provider = services.BuildServiceProvider();
        var terrain = provider.GetRequiredService<ITerrainModel>();
        var cancellationToken = TestContext.Current.CancellationToken;

        await terrain.GetElevationsAsync([TestTiles.PointInWesternTile], cancellationToken);
        await terrain.GetElevationsAsync([TestTiles.PointInEasternTile], cancellationToken);
        tileServer.ForgetRequests();
        await terrain.GetElevationsAsync([TestTiles.PointInEasternTile], cancellationToken);

        Assert.Equal([TestTiles.EasternTileUri], tileServer.RequestedUris);
    }

    [Fact]
    public async Task AddInfrastructure_RegistersAPlaceFinderUsingTheConfiguredKey()
    {
        var geoapify = new StubHttpMessageHandler(HttpStatusCode.OK, """{ "results": [] }""");
        var services = new ServiceCollection();
        services.AddInfrastructure(CompleteConfiguration());
        services.ConfigureHttpClientDefaults(builder => builder.ConfigurePrimaryHttpMessageHandler(() => geoapify));
        await using var provider = services.BuildServiceProvider();

        await provider.GetRequiredService<IPlaceFinder>()
            .FindAsync(new PlaceQuery("Ortisei"), TestContext.Current.CancellationToken);

        Assert.EndsWith($"&apiKey={GeoapifyKey}", Assert.Single(geoapify.RequestedUris).Query, StringComparison.Ordinal);
    }

    [Fact]
    public async Task AddInfrastructure_KeepsTheGeoapifyKeyOutOfTheLogs()
    {
        using var logs = new RecordingLoggerProvider();
        var services = new ServiceCollection()
            .AddLogging(logging => logging.SetMinimumLevel(LogLevel.Trace).AddProvider(logs));
        services.AddInfrastructure(CompleteConfiguration());
        services.ConfigureHttpClientDefaults(builder => builder.ConfigurePrimaryHttpMessageHandler(
            () => new StubHttpMessageHandler(HttpStatusCode.OK, """{ "results": [] }""")));
        await using var provider = services.BuildServiceProvider();

        await provider.GetRequiredService<IPlaceFinder>()
            .FindAsync(new PlaceQuery("Ortisei"), TestContext.Current.CancellationToken);

        Assert.Contains(logs.Messages, message => message.Contains("api.example.test", StringComparison.Ordinal));
        Assert.DoesNotContain(logs.Messages, message => message.Contains(GeoapifyKey, StringComparison.Ordinal));
    }

    [Fact]
    public void AddInfrastructure_RegistersIngestionWorker()
    {
        var services = new ServiceCollection().AddLogging();

        services.AddInfrastructure(CompleteConfiguration());

        using var provider = services.BuildServiceProvider();
        Assert.Contains(provider.GetServices<IHostedService>(), service => service is BulletinIngestionWorker);
    }

    [Fact]
    public void AddInfrastructure_BindsIngestionInterval()
    {
        var services = new ServiceCollection();

        services.AddInfrastructure(CompleteConfiguration());

        using var provider = services.BuildServiceProvider();
        Assert.Equal(TimeSpan.FromMinutes(15), provider.GetRequiredService<IOptions<IngestionOptions>>().Value.Interval);
    }

    [Fact]
    public void AddInfrastructure_ConfiguresHttpClientsWithUserAgentAndTimeout()
    {
        var services = new ServiceCollection();

        services.AddInfrastructure(CompleteConfiguration());

        using var provider = services.BuildServiceProvider();
        using var client = provider.GetRequiredService<IHttpClientFactory>().CreateClient();
        Assert.Equal("Valanghe-demo/1.0", client.DefaultRequestHeaders.UserAgent.ToString());
        Assert.Equal(TimeSpan.FromSeconds(10), client.Timeout);
    }

    [Fact]
    public void AddInfrastructure_RegistersDatabaseMigrator_WhenMigrateOnStartupIsEnabled()
    {
        var configuration = new ConfigurationBuilder()
            .AddConfiguration(CompleteConfiguration())
            .AddInMemoryCollection(new Dictionary<string, string?> { ["Database:MigrateOnStartup"] = "true" })
            .Build();
        var services = new ServiceCollection().AddLogging();

        services.AddInfrastructure(configuration);

        using var provider = services.BuildServiceProvider();
        Assert.Contains(provider.GetServices<IHostedService>(), service => service is DatabaseMigrator);
    }

    [Fact]
    public void AddInfrastructure_DoesNotRegisterDatabaseMigrator_ByDefault()
    {
        var services = new ServiceCollection().AddLogging();

        services.AddInfrastructure(CompleteConfiguration());

        using var provider = services.BuildServiceProvider();
        Assert.DoesNotContain(provider.GetServices<IHostedService>(), service => service is DatabaseMigrator);
    }

    private static IConfiguration CompleteConfiguration() =>
        new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["ConnectionStrings:Valanghe"] = ConnectionString,
                ["Sources:Euregio:BaseUrl"] = "https://static.example.test/bulletins/",
                ["Sources:Euregio:Language"] = "it",
                ["Sources:EawsRegions:BaseUrl"] = "https://gitlab.example.test/micro-regions/",
                ["Sources:EawsRegions:DataVersion"] = "v9.6.0",
                ["Sources:EawsRegions:RegionPrefixes:0"] = "IT-32-BZ",
                ["Sources:Geoapify:BaseUrl"] = "https://api.example.test/v1/",
                ["Sources:Geoapify:ApiKey"] = GeoapifyKey,
                ["Sources:Geoapify:Language"] = "it",
                ["Sources:Geoapify:ResultLimit"] = "5",
                ["Sources:Geoapify:PreferredArea"] = "10.0,45.6,13.0,47.8",
                ["Ingestion:Interval"] = "00:15:00",
                ["Http:UserAgent"] = "Valanghe-demo/1.0",
                ["Http:TimeoutSeconds"] = "10",
                ["Terrain:TileUrlTemplate"] = "https://tiles.example.test/{z}/{x}/{y}.webp",
                ["Terrain:Zoom"] = "14",
                ["Terrain:CacheSizeTiles"] = "64",
            })
            .Build();

    private static IConfiguration ConfigurationWith(params (string Key, string Value)[] overrides) =>
        new ConfigurationBuilder()
            .AddConfiguration(CompleteConfiguration())
            .AddInMemoryCollection(overrides.ToDictionary(setting => setting.Key, string? (setting) => setting.Value))
            .Build();
}
