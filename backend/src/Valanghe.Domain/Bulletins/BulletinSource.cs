using System.Globalization;
using Valanghe.Domain.Regions;

namespace Valanghe.Domain.Bulletins;

public sealed class BulletinSource
{
    private const string BulletinPagePathFormat = "'bulletin/'yyyy-MM-dd";

    private readonly IReadOnlyDictionary<string, string> _avalancheServicesByRegionPrefix;

    private BulletinSource(
        string name,
        Uri url,
        string license,
        IReadOnlyDictionary<string, string> avalancheServicesByRegionPrefix)
    {
        Name = name;
        Url = url;
        License = license;
        _avalancheServicesByRegionPrefix = avalancheServicesByRegionPrefix;
    }

    public static BulletinSource Euregio { get; } = new(
        "Euregio Tirolo – Alto Adige – Trentino",
        new Uri("https://avalanche.report/"),
        "CC BY 4.0",
        new Dictionary<string, string>
        {
            ["AT-07"] = "Servizio valanghe del Tirolo",
            ["IT-32-BZ"] = "Servizio valanghe della Provincia autonoma di Bolzano",
            ["IT-32-TN"] = "Servizio valanghe della Provincia autonoma di Trento",
            ["AT-02"] = "Servizio valanghe della Carinzia",
        });

    public string Name { get; }

    public Uri Url { get; }

    public string License { get; }

    public Uri BulletinPageFor(DateOnly validityDate) =>
        new(Url, validityDate.ToString(BulletinPagePathFormat, CultureInfo.InvariantCulture));

    public string AttributionFor(MicroRegionId regionId) =>
        _avalancheServicesByRegionPrefix
            .First(service => regionId.Value.StartsWith(service.Key + "-", StringComparison.Ordinal))
            .Value;
}
