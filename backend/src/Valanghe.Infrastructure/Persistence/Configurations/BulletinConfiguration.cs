using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Valanghe.Infrastructure.Persistence.Configurations;

internal sealed class BulletinConfiguration : IEntityTypeConfiguration<BulletinRecord>
{
    public void Configure(EntityTypeBuilder<BulletinRecord> builder)
    {
        builder.ToTable("bulletins");
        builder.HasKey(bulletin => bulletin.Id);
        builder.HasIndex(bulletin => new { bulletin.SourceName, bulletin.ValidityDate }).IsUnique();
        builder.Property(bulletin => bulletin.Id).HasColumnName("id");
        builder.Property(bulletin => bulletin.SourceName).HasColumnName("source_name");
        builder.Property(bulletin => bulletin.ValidityDate).HasColumnName("validity_date");
        builder.Property(bulletin => bulletin.ValidFrom).HasColumnName("valid_from");
        builder.Property(bulletin => bulletin.ValidUntil).HasColumnName("valid_until");
        builder.Property(bulletin => bulletin.PublishedAt).HasColumnName("published_at");
        builder.Property(bulletin => bulletin.IsUnscheduled).HasColumnName("is_unscheduled");
        builder.Property(bulletin => bulletin.Forecasts).HasColumnName("forecasts").HasColumnType("jsonb");
    }
}
