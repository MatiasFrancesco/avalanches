using System.Collections.Frozen;
using System.Globalization;
using System.Text.Json;
using Valanghe.Domain.Bulletins;
using Valanghe.Domain.Geography;
using Valanghe.Domain.Regions;

namespace Valanghe.Infrastructure.Sources.Euregio;

public static class CaamlTranslator
{
    private const string TreelineBound = "treeline";

    // "no_rating": il servizio non ha valutato la regione, che resta senza grado (dato non disponibile).
    private const string NoRating = "no_rating";

    private static readonly JsonSerializerOptions CaamlJsonOptions = new(JsonSerializerDefaults.Web);

    // I tipi EAWS non principali (es. "favourable_situation") non descrivono un pericolo da confrontare col terreno.
    private static readonly FrozenDictionary<string, AvalancheProblemType> MainProblemTypes =
        new Dictionary<string, AvalancheProblemType>
        {
            ["new_snow"] = AvalancheProblemType.NewSnow,
            ["wind_slab"] = AvalancheProblemType.WindSlab,
            ["persistent_weak_layers"] = AvalancheProblemType.PersistentWeakLayers,
            ["wet_snow"] = AvalancheProblemType.WetSnow,
            ["gliding_snow"] = AvalancheProblemType.GlidingSnow,
        }.ToFrozenDictionary();

    public static Bulletin Translate(string caamlJson, DateOnly validityDate)
    {
        var document = JsonSerializer.Deserialize<CaamlDocument>(caamlJson, CaamlJsonOptions)
            ?? throw new JsonException("Il documento CAAML è vuoto.");
        var bulletins = document.Bulletins;

        return new Bulletin(
            BulletinSource.Euregio,
            validityDate,
            validFrom: bulletins.Min(bulletin => bulletin.ValidTime.StartTime),
            validUntil: bulletins.Max(bulletin => bulletin.ValidTime.EndTime),
            publishedAt: bulletins.Max(bulletin => bulletin.PublicationTime),
            isUnscheduled: bulletins.Any(bulletin => bulletin.Unscheduled),
            forecasts: [.. bulletins.SelectMany(bulletin => bulletin.Regions.Select(region => ToForecast(bulletin, region)))]);
    }

    private static RegionForecast ToForecast(CaamlBulletin bulletin, CaamlRegion region) =>
        new(
            MicroRegionId.Create(region.RegionId),
            region.Name,
            dangerRatings:
            [
                .. bulletin.DangerRatings
                    .Where(rating => rating.MainValue != NoRating)
                    .Select(ToDangerRating),
            ],
            problems:
            [
                .. bulletin.AvalancheProblems
                    .Where(problem => MainProblemTypes.ContainsKey(problem.ProblemType))
                    .Select(ToAvalancheProblem),
            ]);

    private static AvalancheProblem ToAvalancheProblem(CaamlAvalancheProblem problem) =>
        new(
            MainProblemTypes[problem.ProblemType],
            problem.Aspects is { Count: > 0 } aspects ? new AspectSet(aspects.Select(ToAspect)) : AspectSet.All,
            ToElevationBand(problem.Elevation),
            ToDayPeriod(problem.ValidTimePeriod));

    private static Aspect ToAspect(string aspect) =>
        Enum.TryParse<Aspect>(aspect, out var parsed)
            ? parsed
            : throw new JsonException($"Esposizione CAAML sconosciuta: '{aspect}'.");

    private static DayPeriod ToDayPeriod(string validTimePeriod) => validTimePeriod switch
    {
        "all_day" => DayPeriod.AllDay,
        "earlier" => DayPeriod.Earlier,
        "later" => DayPeriod.Later,
        _ => throw new JsonException($"Parte della giornata CAAML sconosciuta: '{validTimePeriod}'."),
    };

    private static DangerRating ToDangerRating(CaamlDangerRating rating) =>
        new(ToDangerLevel(rating.MainValue), ToElevationBand(rating.Elevation), ToDayPeriod(rating.ValidTimePeriod));

    private static ElevationBand ToElevationBand(CaamlElevation? elevation) =>
        elevation is null
            ? ElevationBand.All
            : new ElevationBand(ToElevationBound(elevation.LowerBound), ToElevationBound(elevation.UpperBound));

    private static ElevationBound? ToElevationBound(string? bound) => bound switch
    {
        null => null,
        TreelineBound => ElevationBound.Treeline,
        _ => ElevationBound.Meters(int.Parse(bound, CultureInfo.InvariantCulture)),
    };

    private static DangerLevel ToDangerLevel(string mainValue) => mainValue switch
    {
        "low" => new DangerLevel(1),
        "moderate" => new DangerLevel(2),
        "considerable" => new DangerLevel(3),
        "high" => new DangerLevel(4),
        "very_high" => new DangerLevel(5),
        _ => throw new JsonException($"Grado di pericolo CAAML sconosciuto: '{mainValue}'."),
    };
}
