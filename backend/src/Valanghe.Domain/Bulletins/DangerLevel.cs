namespace Valanghe.Domain.Bulletins;

public sealed record DangerLevel
{
    private const int Lowest = 1;
    private const int Highest = 5;
    private const int FirstHighLevel = 4;

    public DangerLevel(int value)
    {
        ArgumentOutOfRangeException.ThrowIfLessThan(value, Lowest);
        ArgumentOutOfRangeException.ThrowIfGreaterThan(value, Highest);
        Value = value;
    }

    public int Value { get; }

    public string Label => Value switch
    {
        1 => "debole",
        2 => "moderato",
        3 => "marcato",
        4 => "forte",
        _ => "molto forte",
    };

    public bool IsHigh => Value >= FirstHighLevel;

    public static DangerLevel Max(DangerLevel first, DangerLevel second) =>
        first.Value >= second.Value ? first : second;
}
