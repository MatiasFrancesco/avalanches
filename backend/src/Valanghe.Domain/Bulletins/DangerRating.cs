namespace Valanghe.Domain.Bulletins;

public sealed record DangerRating(DangerLevel Level, ElevationBand Elevation, DayPeriod Period);
