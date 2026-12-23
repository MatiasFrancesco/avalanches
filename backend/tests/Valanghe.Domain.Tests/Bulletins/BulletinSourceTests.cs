using Valanghe.Domain.Bulletins;
using Valanghe.Domain.Regions;

namespace Valanghe.Domain.Tests.Bulletins;

public class BulletinSourceTests
{
    [Theory]
    [InlineData("AT-07-01", "Servizio valanghe del Tirolo")]
    [InlineData("IT-32-BZ-01", "Servizio valanghe della Provincia autonoma di Bolzano")]
    [InlineData("IT-32-TN-01", "Servizio valanghe della Provincia autonoma di Trento")]
    [InlineData("AT-02-01", "Servizio valanghe della Carinzia")]
    public void AttributionFor_ReturnsAvalancheServiceOfRegionPrefix(string regionId, string expectedService)
    {
        var attribution = BulletinSource.Euregio.AttributionFor(MicroRegionId.Create(regionId));

        Assert.Equal(expectedService, attribution);
    }

    [Fact]
    public void Euregio_DescribesOriginalSourceAndLicense()
    {
        var euregio = BulletinSource.Euregio;

        Assert.Equal("Euregio Tirolo – Alto Adige – Trentino", euregio.Name);
        Assert.Equal(new Uri("https://avalanche.report/"), euregio.Url);
        Assert.Equal("CC BY 4.0", euregio.License);
    }
}
