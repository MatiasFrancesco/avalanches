using Microsoft.EntityFrameworkCore;
using Valanghe.Infrastructure.Persistence;

namespace Valanghe.Infrastructure.Tests.Persistence;

[Collection(PostgresContainerFixture.CollectionName)]
public sealed class DatabaseMigratorTests(PostgresContainerFixture postgres) : IAsyncDisposable
{
    private readonly IsolatedDatabase _database = IsolatedDatabase.CreateWithoutSchema(postgres);

    [Fact]
    public async Task StartAsync_AppliesMigrations()
    {
        await new DatabaseMigrator(_database.ContextFactory).StartAsync(TestContext.Current.CancellationToken);

        await using var context = await _database.ContextFactory.CreateDbContextAsync(TestContext.Current.CancellationToken);
        Assert.Empty(await context.Database.GetPendingMigrationsAsync(TestContext.Current.CancellationToken));
        Assert.False(await context.Bulletins.AnyAsync(TestContext.Current.CancellationToken));
        Assert.False(await context.MicroRegions.AnyAsync(TestContext.Current.CancellationToken));
    }

    public ValueTask DisposeAsync() => _database.DisposeAsync();
}
