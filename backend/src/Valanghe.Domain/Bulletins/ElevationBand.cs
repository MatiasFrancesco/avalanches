namespace Valanghe.Domain.Bulletins;

public sealed record ElevationBand
{
    public ElevationBand(ElevationBound? lower, ElevationBound? upper)
    {
        if (lower?.FixedMeters >= upper?.FixedMeters)
        {
            throw new ArgumentException("Il limite inferiore della fascia deve stare sotto quello superiore.", nameof(lower));
        }

        Lower = lower;
        Upper = upper;
    }

    public static ElevationBand All { get; } = new(lower: null, upper: null);

    public ElevationBound? Lower { get; }

    public ElevationBound? Upper { get; }

    public bool UsesTreeline => Lower == ElevationBound.Treeline || Upper == ElevationBound.Treeline;

    public bool Contains(double elevation) =>
        (Lower?.AsLowerLimitMeters is not { } lowerMeters || elevation >= lowerMeters)
        && (Upper?.AsUpperLimitMeters is not { } upperMeters || elevation <= upperMeters);
}
