using System.Net.Http.Json;
using Microsoft.Extensions.Options;
using Valanghe.Application.Regions;
using Valanghe.Domain.Regions;

namespace Valanghe.Infrastructure.Sources.EawsRegions;

public sealed class EawsMicroRegionSource(
    HttpClient httpClient,
    IOptions<EawsRegionsOptions> options,
    TimeProvider timeProvider) : IMicroRegionSource
{
    public async Task<IReadOnlyList<MicroRegionGeometry>> FetchAsync(CancellationToken cancellationToken)
    {
        var today = DateOnly.FromDateTime(timeProvider.GetUtcNow().UtcDateTime);
        var regions = new List<MicroRegionGeometry>();
        foreach (var prefix in options.Value.RegionPrefixes)
        {
            var document = await httpClient.GetFromJsonAsync<EawsMicroRegionsDocument>(MicroRegionsFileUri(prefix), cancellationToken);
            regions.AddRange(RegionsInForce(document!, today));
        }

        return regions;
    }

    private Uri MicroRegionsFileUri(string regionPrefix) =>
        new(options.Value.BaseUrl, $"{regionPrefix}_micro-regions.geojson.json");

    private IEnumerable<MicroRegionGeometry> RegionsInForce(EawsMicroRegionsDocument document, DateOnly today) =>
        document.Features
            .Where(feature => feature.Properties.IsInForceOn(today))
            .Select(feature => new MicroRegionGeometry(
                MicroRegionId.Create(feature.Properties.Id),
                feature.Geometry.GetRawText(),
                options.Value.DataVersion));
}
