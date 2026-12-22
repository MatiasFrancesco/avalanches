using Microsoft.EntityFrameworkCore;

namespace Valanghe.Infrastructure.Persistence;

public sealed class ValangheDbContext(DbContextOptions<ValangheDbContext> options) : DbContext(options)
{
    public DbSet<BulletinRecord> Bulletins => Set<BulletinRecord>();

    public DbSet<MicroRegionRecord> MicroRegions => Set<MicroRegionRecord>();

    protected override void OnModelCreating(ModelBuilder modelBuilder) =>
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(ValangheDbContext).Assembly);
}
