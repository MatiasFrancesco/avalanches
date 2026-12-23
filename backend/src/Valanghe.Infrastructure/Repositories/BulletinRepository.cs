using Microsoft.EntityFrameworkCore;
using Valanghe.Application.Bulletins;
using Valanghe.Domain.Bulletins;
using Valanghe.Infrastructure.Persistence;

namespace Valanghe.Infrastructure.Repositories;

public sealed class BulletinRepository(IDbContextFactory<ValangheDbContext> contextFactory) : IBulletinRepository
{
    public async Task<Bulletin?> FindAsync(DateOnly validityDate, CancellationToken cancellationToken)
    {
        await using var context = await contextFactory.CreateDbContextAsync(cancellationToken);
        var record = await context.Bulletins
            .AsNoTracking()
            .SingleOrDefaultAsync(bulletin => bulletin.ValidityDate == validityDate, cancellationToken);
        return record?.ToDomain();
    }

    public async Task SaveAsync(Bulletin bulletin, CancellationToken cancellationToken)
    {
        var record = BulletinRecord.FromDomain(bulletin);
        await using var context = await contextFactory.CreateDbContextAsync(cancellationToken);
        await using var transaction = await context.Database.BeginTransactionAsync(cancellationToken);
        await context.Bulletins
            .Where(stored => stored.SourceName == record.SourceName && stored.ValidityDate == record.ValidityDate)
            .ExecuteDeleteAsync(cancellationToken);
        context.Bulletins.Add(record);
        await context.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
    }
}
