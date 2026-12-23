using Microsoft.EntityFrameworkCore;
using Valanghe.Application.Regions;
using Valanghe.Infrastructure.Persistence;

namespace Valanghe.Infrastructure.Repositories;

public sealed class MicroRegionRepository(IDbContextFactory<ValangheDbContext> contextFactory) : IMicroRegionRepository
{
    public async Task<bool> AnyAsync(CancellationToken cancellationToken)
    {
        await using var context = await contextFactory.CreateDbContextAsync(cancellationToken);
        return await context.MicroRegions.AnyAsync(cancellationToken);
    }

    public async Task SaveAllAsync(IReadOnlyList<MicroRegionGeometry> regions, CancellationToken cancellationToken)
    {
        await using var context = await contextFactory.CreateDbContextAsync(cancellationToken);
        context.MicroRegions.AddRange(regions.Select(MicroRegionRecord.FromGeometry));
        await context.SaveChangesAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<MicroRegionGeometry>> GetAllAsync(CancellationToken cancellationToken)
    {
        await using var context = await contextFactory.CreateDbContextAsync(cancellationToken);
        var records = await context.MicroRegions.AsNoTracking().ToListAsync(cancellationToken);
        return [.. records.Select(record => record.ToGeometry())];
    }
}
