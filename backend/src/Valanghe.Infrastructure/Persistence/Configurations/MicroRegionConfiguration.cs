using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Valanghe.Infrastructure.Persistence.Configurations;

internal sealed class MicroRegionConfiguration : IEntityTypeConfiguration<MicroRegionRecord>
{
    public void Configure(EntityTypeBuilder<MicroRegionRecord> builder)
    {
        builder.ToTable("micro_regions");
        builder.HasKey(region => region.Id);
        builder.Property(region => region.Id).HasColumnName("id");
        builder.Property(region => region.DataVersion).HasColumnName("data_version");
        builder.Property(region => region.GeoJson).HasColumnName("geojson");
    }
}
