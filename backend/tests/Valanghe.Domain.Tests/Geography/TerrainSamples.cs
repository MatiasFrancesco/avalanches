using Valanghe.Domain.Geography;

namespace Valanghe.Domain.Tests.Geography;

internal static class TerrainSamples
{
    private const double GridSpacingMeters = 10;
    private const double DegreesPerAspect = 45;

    public static TerrainSample Slope(double elevation, Aspect descentAspect, double slopeDegrees)
    {
        var descentAzimuth = double.DegreesToRadians((int)descentAspect * DegreesPerAspect);
        var rise = GridSpacingMeters * Math.Tan(double.DegreesToRadians(slopeDegrees));
        return FromIncline(elevation, northRise: -rise * Math.Cos(descentAzimuth), eastRise: -rise * Math.Sin(descentAzimuth));
    }

    public static TerrainSample Flat(double elevation) => FromIncline(elevation, northRise: 0, eastRise: 0);

    public static ElevationGrid InclineGrid(double centralElevation, double northRise, double eastRise)
    {
        var elevations = new List<double>();
        for (var row = -1; row <= 1; row++)
        {
            for (var column = -1; column <= 1; column++)
            {
                elevations.Add(centralElevation - row * northRise + column * eastRise);
            }
        }

        return new ElevationGrid(elevations, GridSpacingMeters);
    }

    private static TerrainSample FromIncline(double centralElevation, double northRise, double eastRise) =>
        TerrainSample.FromElevationGrid(InclineGrid(centralElevation, northRise, eastRise));
}
