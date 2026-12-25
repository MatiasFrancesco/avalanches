namespace Valanghe.Infrastructure.Sources.Geoapify;

public sealed class GeoapifyOptions
{
    public required Uri BaseUrl { get; init; }

    public required string ApiKey { get; init; }

    public required string Language { get; init; }

    public required int ResultLimit { get; init; }

    /// <summary>Rettangolo "ovest,sud,est,nord": i suoi luoghi vengono prima, senza escludere gli altri.</summary>
    public required string PreferredArea { get; init; }
}
