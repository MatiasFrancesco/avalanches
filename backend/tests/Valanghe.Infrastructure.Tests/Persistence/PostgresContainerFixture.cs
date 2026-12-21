using Testcontainers.PostgreSql;

namespace Valanghe.Infrastructure.Tests.Persistence;

public sealed class PostgresContainerFixture : IAsyncLifetime
{
    public const string CollectionName = "PostgreSQL";

    private const string PostgresImage = "postgres:18-alpine";

    private readonly PostgreSqlContainer _container = new PostgreSqlBuilder(PostgresImage).Build();

    public string ConnectionString => _container.GetConnectionString();

    public async ValueTask InitializeAsync() => await _container.StartAsync();

    public ValueTask DisposeAsync() => _container.DisposeAsync();
}

[CollectionDefinition(PostgresContainerFixture.CollectionName)]
public sealed class PostgresContainerDefinition : ICollectionFixture<PostgresContainerFixture>;
