using Valanghe.Domain.Bulletins;

namespace Valanghe.Domain.Tests.Bulletins;

public class DangerLevelTests
{
    [Theory]
    [InlineData(0)]
    [InlineData(6)]
    public void Constructor_Throws_WhenOutsideOneToFive(int value)
    {
        Assert.Throws<ArgumentOutOfRangeException>(() => new DangerLevel(value));
    }

    [Theory]
    [InlineData(1, "debole")]
    [InlineData(2, "moderato")]
    [InlineData(3, "marcato")]
    [InlineData(4, "forte")]
    [InlineData(5, "molto forte")]
    public void Label_ReturnsItalianEawsLabel(int value, string expectedLabel)
    {
        Assert.Equal(expectedLabel, new DangerLevel(value).Label);
    }

    [Theory]
    [InlineData(1, false)]
    [InlineData(3, false)]
    [InlineData(4, true)]
    [InlineData(5, true)]
    public void IsHigh_IsTrueOnlyForFourAndFive(int value, bool expected)
    {
        Assert.Equal(expected, new DangerLevel(value).IsHigh);
    }

    [Fact]
    public void Max_ReturnsHigherLevel()
    {
        var moderate = new DangerLevel(2);
        var considerable = new DangerLevel(3);

        Assert.Equal(considerable, DangerLevel.Max(moderate, considerable));
        Assert.Equal(considerable, DangerLevel.Max(considerable, moderate));
    }
}
