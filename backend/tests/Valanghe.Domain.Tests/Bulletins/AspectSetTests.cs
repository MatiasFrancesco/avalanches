using Valanghe.Domain.Bulletins;
using Valanghe.Domain.Geography;

namespace Valanghe.Domain.Tests.Bulletins;

public class AspectSetTests
{
    [Fact]
    public void Constructor_Throws_WhenEmpty()
    {
        Assert.Throws<ArgumentException>(() => new AspectSet([]));
    }

    [Fact]
    public void Contains_IsTrueOnlyForIncludedAspects()
    {
        var northern = new AspectSet([Aspect.NW, Aspect.N, Aspect.NE]);

        Assert.True(northern.Contains(Aspect.N));
        Assert.False(northern.Contains(Aspect.S));
    }

    [Fact]
    public void All_ContainsEveryAspect()
    {
        Assert.All(Enum.GetValues<Aspect>(), aspect => Assert.True(AspectSet.All.Contains(aspect)));
    }
}
