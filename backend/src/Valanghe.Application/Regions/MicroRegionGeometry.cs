using Valanghe.Domain.Regions;

namespace Valanghe.Application.Regions;

public sealed record MicroRegionGeometry(MicroRegionId RegionId, string GeoJson, string DataVersion);
