using Valanghe.Domain.Bulletins;

namespace Valanghe.Domain.Tests.Bulletins;

public class ElevationBandTests
{
    [Theory]
    [InlineData(-1)]
    [InlineData(9001)]
    public void Meters_Throws_WhenOutsideZeroToNineThousand(int meters)
    {
        Assert.Throws<ArgumentOutOfRangeException>(() => ElevationBound.Meters(meters));
    }

    [Theory]
    [InlineData(2200, 2200)]
    [InlineData(2400, 2200)]
    public void Constructor_Throws_WhenLowerIsNotBelowUpper(int lower, int upper)
    {
        Assert.Throws<ArgumentException>(
            () => new ElevationBand(ElevationBound.Meters(lower), ElevationBound.Meters(upper)));
    }

    [Fact]
    public void Contains_IncludesNumericLowerBound()
    {
        var above2200 = new ElevationBand(ElevationBound.Meters(2200), upper: null);

        Assert.False(above2200.Contains(2199));
        Assert.True(above2200.Contains(2200));
    }

    [Fact]
    public void Contains_IncludesNumericUpperBound()
    {
        var below2200 = new ElevationBand(lower: null, ElevationBound.Meters(2200));

        Assert.True(below2200.Contains(2200));
        Assert.False(below2200.Contains(2201));
    }

    [Theory]
    [InlineData(0)]
    [InlineData(4810)]
    public void All_ContainsEveryElevation(double elevation)
    {
        Assert.True(ElevationBand.All.Contains(elevation));
    }

    [Fact]
    public void Contains_TreatsTreelineLowerBoundAs1800()
    {
        var aboveTreeline = new ElevationBand(ElevationBound.Treeline, upper: null);

        Assert.False(aboveTreeline.Contains(1799));
        Assert.True(aboveTreeline.Contains(1800));
    }

    [Fact]
    public void Contains_TreatsTreelineUpperBoundAs2200()
    {
        var belowTreeline = new ElevationBand(lower: null, ElevationBound.Treeline);

        Assert.True(belowTreeline.Contains(2200));
        Assert.False(belowTreeline.Contains(2201));
    }

    [Fact]
    public void UsesTreeline_IsTrueWhenAnyBoundIsTreeline()
    {
        Assert.True(new ElevationBand(ElevationBound.Treeline, upper: null).UsesTreeline);
        Assert.True(new ElevationBand(lower: null, ElevationBound.Treeline).UsesTreeline);
        Assert.False(new ElevationBand(ElevationBound.Meters(2000), upper: null).UsesTreeline);
    }
}
