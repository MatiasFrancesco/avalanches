using Valanghe.Domain.Regions;

namespace Valanghe.Application.Regions;

public abstract record MicroRegionLookup
{
    private MicroRegionLookup()
    {
    }

    public sealed record Found(MicroRegionId RegionId) : MicroRegionLookup;

    public sealed record OutsideCoverage : MicroRegionLookup;
}
