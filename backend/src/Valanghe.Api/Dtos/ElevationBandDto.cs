using Valanghe.Domain.Bulletins;

namespace Valanghe.Api.Dtos;

/// <summary>
/// Ogni limite è un intero in metri, la stringa "treeline" (limite del bosco) oppure null (nessun limite),
/// come nel contratto: per questo i limiti sono di tipo object.
/// </summary>
public sealed record ElevationBandDto(object? Lower, object? Upper)
{
    private const string TreelineValue = "treeline";

    public static ElevationBandDto From(ElevationBand band) => new(BoundValue(band.Lower), BoundValue(band.Upper));

    private static object? BoundValue(ElevationBound? bound) =>
        bound switch
        {
            null => null,
            { FixedMeters: { } meters } => meters,
            _ => TreelineValue,
        };
}
