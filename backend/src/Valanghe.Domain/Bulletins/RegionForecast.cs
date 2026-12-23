using Valanghe.Domain.Geography;
using Valanghe.Domain.Regions;

namespace Valanghe.Domain.Bulletins;

public sealed class RegionForecast
{
    private const int MaxRegionNameLength = 100;

    public RegionForecast(
        MicroRegionId regionId,
        string regionName,
        IReadOnlyList<DangerRating> dangerRatings,
        IReadOnlyList<AvalancheProblem> problems)
    {
        if (string.IsNullOrWhiteSpace(regionName) || regionName.Length > MaxRegionNameLength)
        {
            throw new ArgumentException(
                $"Il nome della micro-regione è obbligatorio e ha al massimo {MaxRegionNameLength} caratteri.",
                nameof(regionName));
        }

        RegionId = regionId;
        RegionName = regionName;
        DangerRatings = dangerRatings;
        Problems = problems;
    }

    public MicroRegionId RegionId { get; }

    public string RegionName { get; }

    public IReadOnlyList<DangerRating> DangerRatings { get; }

    public IReadOnlyList<AvalancheProblem> Problems { get; }

    public bool IsRatedAt(double elevation) => RatingsAt(elevation).Any();

    public DangerLevel DangerLevelAt(double elevation) => HighestLevelOf(RatingsAt(elevation));

    public TerrainAssessment Assess(TerrainSample terrain)
    {
        var ratings = RatingsAt(terrain.Elevation).ToList();
        if (ratings.Count == 0)
        {
            throw new InvalidOperationException($"Nessun grado di pericolo copre la quota di {terrain.Elevation:0} m.");
        }

        var dangerLevel = HighestLevelOf(ratings);
        var matchedProblems = Problems.Where(problem => problem.Affects(terrain)).ToList();
        var isMatched = matchedProblems.Count > 0;
        var isDiffuseHighDanger = !isMatched && terrain.IsSteep && dangerLevel.IsHigh;
        var dangerVariesDuringDay = ratings.Select(rating => rating.Level).Distinct().Count() > 1;

        return new TerrainAssessment(AttentionLevelFor(isMatched, terrain.IsSteep, dangerLevel), dangerLevel, isDiffuseHighDanger)
        {
            MatchedProblems = matchedProblems,
            DangerLevelPeriod = dangerVariesDuringDay
                ? ratings.First(rating => rating.Level == dangerLevel).Period
                : DayPeriod.AllDay,
            DangerVariesDuringDay = dangerVariesDuringDay,
            UsesTreelineEstimate = ratings.Any(rating => rating.Elevation.UsesTreeline),
        };
    }

    private static AttentionLevel AttentionLevelFor(bool isMatched, bool isSteep, DangerLevel dangerLevel) =>
        (isMatched, isSteep) switch
        {
            (true, true) => AttentionLevel.Critical,
            (true, false) => AttentionLevel.ToEvaluate,
            (false, true) when dangerLevel.IsHigh => AttentionLevel.ToEvaluate,
            _ => AttentionLevel.NoMatch,
        };

    private static DangerLevel HighestLevelOf(IEnumerable<DangerRating> ratings) =>
        ratings.Select(rating => rating.Level).Aggregate(DangerLevel.Max);

    private IEnumerable<DangerRating> RatingsAt(double elevation) =>
        DangerRatings.Where(rating => rating.Elevation.Contains(elevation));
}
