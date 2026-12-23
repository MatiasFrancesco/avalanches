using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Npgsql;
using Valanghe.Infrastructure.Persistence;

namespace Valanghe.Infrastructure.Tests.Persistence;

// Un database nuovo per ogni test, nello stesso container: i test restano indipendenti.
internal sealed class IsolatedDatabase : IAsyncDisposable
{
    private IsolatedDatabase(IDbContextFactory<ValangheDbContext> contextFactory) => ContextFactory = contextFactory;

    public IDbContextFactory<ValangheDbContext> ContextFactory { get; }

    public static async Task<IsolatedDatabase> CreateAsync(PostgresContainerFixture postgres)
    {
        var database = CreateWithoutSchema(postgres);
        await using var context = await database.ContextFactory.CreateDbContextAsync();
        await context.Database.MigrateAsync();
        return database;
    }

    // Il database si crea alla prima migrazione; EnsureDeleted lo elimina comunque.
    public static IsolatedDatabase CreateWithoutSchema(PostgresContainerFixture postgres)
    {
        var connectionString = new NpgsqlConnectionStringBuilder(postgres.ConnectionString)
        {
            Database = $"valanghe_{Guid.NewGuid():N}",
        }.ConnectionString;
        var options = new DbContextOptionsBuilder<ValangheDbContext>().UseNpgsql(connectionString).Options;
        return new IsolatedDatabase(new PooledDbContextFactory<ValangheDbContext>(options));
    }

    public async ValueTask DisposeAsync()
    {
        await using var context = await ContextFactory.CreateDbContextAsync();
        await context.Database.EnsureDeletedAsync();
    }
}
