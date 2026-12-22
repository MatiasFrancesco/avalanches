namespace Valanghe.Infrastructure.Sources.EawsRegions;

public sealed class EawsRegionsOptions
{
    public required Uri BaseUrl { get; init; }

    public required string DataVersion { get; init; }

    public required IReadOnlyList<string> RegionPrefixes { get; init; }
}
