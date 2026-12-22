using Valanghe.Application.Regions;
using Valanghe.Domain.Regions;

namespace Valanghe.Infrastructure.Persistence;

public sealed class MicroRegionRecord
{
    public required string Id { get; init; }

    public required string DataVersion { get; init; }

    public required string GeoJson { get; init; }

    public static MicroRegionRecord FromGeometry(MicroRegionGeometry region) =>
        new() { Id = region.RegionId.Value, DataVersion = region.DataVersion, GeoJson = region.GeoJson };

    public MicroRegionGeometry ToGeometry() => new(MicroRegionId.Create(Id), GeoJson, DataVersion);
}
