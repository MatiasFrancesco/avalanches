namespace Valanghe.Domain.Bulletins;

public sealed record ElevationBound
{
    private const int LowestMeters = 0;
    private const int HighestMeters = 9000;
    // Il limite del bosco non ha una quota fissa: la fascia prudente 1800–2200 m (research R4)
    // estende sempre la fascia valutata verso la parte più ampia.
    private const int TreelineAsLowerLimitMeters = 1800;
    private const int TreelineAsUpperLimitMeters = 2200;

    private ElevationBound(int? meters) => FixedMeters = meters;

    public static ElevationBound Treeline { get; } = new(meters: null);

    public int? FixedMeters { get; }

    public int AsLowerLimitMeters => FixedMeters ?? TreelineAsLowerLimitMeters;

    public int AsUpperLimitMeters => FixedMeters ?? TreelineAsUpperLimitMeters;

    public static ElevationBound Meters(int meters)
    {
        ArgumentOutOfRangeException.ThrowIfLessThan(meters, LowestMeters);
        ArgumentOutOfRangeException.ThrowIfGreaterThan(meters, HighestMeters);
        return new ElevationBound(meters);
    }
}
