namespace Valanghe.Domain.Geography;

public sealed record TerrainSample
{
    private const int AspectCount = 8;
    private const double DegreesPerAspect = 360.0 / AspectCount;
    private const double FullCircleDegrees = 360;
    private const double MinimumSlopeWithAspectDegrees = 5;
    private const int CentralPointIndex = 4;
    private const double SteepSlopeThresholdDegrees = 30;

    private TerrainSample(double elevation, double slopeDegrees, Aspect? aspect)
    {
        Elevation = elevation;
        SlopeDegrees = slopeDegrees;
        Aspect = aspect;
    }

    public double Elevation { get; }

    public double SlopeDegrees { get; }

    public Aspect? Aspect { get; }

    public bool IsSteep => SlopeDegrees >= SteepSlopeThresholdDegrees;

    // Metodo di Horn (research R7): griglia 3×3 riga per riga da nord-ovest.
    public static TerrainSample FromElevationGrid(ElevationGrid grid)
    {
        var z = grid.Elevations;
        var eastwardRise = (z[2] + 2 * z[5] + z[8] - (z[0] + 2 * z[3] + z[6])) / (8 * grid.Spacing);
        var northwardRise = (z[0] + 2 * z[1] + z[2] - (z[6] + 2 * z[7] + z[8])) / (8 * grid.Spacing);
        var gradient = Math.Sqrt(eastwardRise * eastwardRise + northwardRise * northwardRise);
        var slopeDegrees = double.RadiansToDegrees(Math.Atan(gradient));
        Aspect? aspect = slopeDegrees < MinimumSlopeWithAspectDegrees ? null : DescentAspect(eastwardRise, northwardRise);

        return new TerrainSample(z[CentralPointIndex], slopeDegrees, aspect);
    }

    private static Aspect DescentAspect(double eastwardRise, double northwardRise)
    {
        var azimuthDegrees = double.RadiansToDegrees(Math.Atan2(-eastwardRise, -northwardRise));
        var normalizedAzimuth = (azimuthDegrees + FullCircleDegrees) % FullCircleDegrees;
        return (Aspect)((int)Math.Round(normalizedAzimuth / DegreesPerAspect) % AspectCount);
    }
}
