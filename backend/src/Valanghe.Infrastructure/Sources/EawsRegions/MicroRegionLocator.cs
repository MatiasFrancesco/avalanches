using System.Text.Json;
using NetTopologySuite.Geometries;
using NetTopologySuite.Index.Strtree;
using NetTopologySuite.IO.Converters;
using Valanghe.Application.Regions;
using Valanghe.Domain.Geography;
using Valanghe.Domain.Regions;

namespace Valanghe.Infrastructure.Sources.EawsRegions;

public sealed class MicroRegionLocator(IMicroRegionRepository repository) : IMicroRegionLocator
{
    private static readonly JsonSerializerOptions GeoJsonOptions = new() { Converters = { new GeoJsonConverterFactory() } };

    private STRtree<IndexedRegion>? _index;

    public async Task<MicroRegionLookup> LocateAsync(GeoPoint point, CancellationToken cancellationToken)
    {
        // Un indice vuoto si ricarica: la prima richiesta può arrivare prima che le micro-regioni siano salvate.
        if (_index is null || _index.IsEmpty)
            _index = await LoadIndexAsync(cancellationToken);
        var location = new Point(point.Longitude, point.Latitude);
        var region = _index.Query(location.EnvelopeInternal).FirstOrDefault(region => region.Geometry.Contains(location));
        return region is null ? new MicroRegionLookup.OutsideCoverage() : new MicroRegionLookup.Found(region.RegionId);
    }

    private async Task<STRtree<IndexedRegion>> LoadIndexAsync(CancellationToken cancellationToken)
    {
        var index = new STRtree<IndexedRegion>();
        foreach (var region in await repository.GetAllAsync(cancellationToken))
        {
            var geometry = ReadGeometry(region.GeoJson);
            index.Insert(geometry.EnvelopeInternal, new IndexedRegion(region.RegionId, geometry));
        }

        index.Build();
        return index;
    }

    private static Geometry ReadGeometry(string geoJson) => JsonSerializer.Deserialize<Geometry>(geoJson, GeoJsonOptions)!;

    private sealed record IndexedRegion(MicroRegionId RegionId, Geometry Geometry);
}
