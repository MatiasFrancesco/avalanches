using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Hosting;

namespace Valanghe.Infrastructure.Persistence;

public sealed class DatabaseMigrator(IDbContextFactory<ValangheDbContext> contextFactory) : IHostedService
{
    public async Task StartAsync(CancellationToken cancellationToken)
    {
        await using var context = await contextFactory.CreateDbContextAsync(cancellationToken);
        await context.Database.MigrateAsync(cancellationToken);
    }

    public Task StopAsync(CancellationToken cancellationToken) => Task.CompletedTask;
}
