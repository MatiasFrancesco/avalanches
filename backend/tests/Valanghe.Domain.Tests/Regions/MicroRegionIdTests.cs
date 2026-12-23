using Valanghe.Domain.Regions;

namespace Valanghe.Domain.Tests.Regions;

public class MicroRegionIdTests
{
    [Theory]
    [InlineData("AT-07-14-01")]
    [InlineData("IT-32-BZ-01")]
    [InlineData("IT-32-TN-13")]
    public void Create_AcceptsEawsIdentifiers(string identifier)
    {
        var regionId = MicroRegionId.Create(identifier);

        Assert.Equal(identifier, regionId.Value);
    }

    [Theory]
    [InlineData("")]
    [InlineData("it-32")]
    [InlineData("AT07")]
    public void Create_Throws_WhenFormatIsInvalid(string identifier)
    {
        Assert.Throws<ArgumentException>(() => MicroRegionId.Create(identifier));
    }
}
