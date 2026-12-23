using Valanghe.Domain.Bulletins;

namespace Valanghe.Domain.Routes;

public sealed record EquipmentList
{
    private static readonly IReadOnlyList<EquipmentItem> MandatoryKit =
        [EquipmentItem.AvalancheTransceiver, EquipmentItem.Shovel, EquipmentItem.Probe];

    private static readonly IReadOnlyList<EquipmentItem> DrySnowKit = [EquipmentItem.AirbagPack, EquipmentItem.Helmet];

    // Tabella di research R10: l'airbag e il casco riducono le conseguenze nelle valanghe asciutte;
    // in quelle bagnate e di slittamento contano soprattutto il momento e il luogo.
    private static readonly Dictionary<AvalancheProblemType, IReadOnlyList<EquipmentItem>> SuggestedItemsByProblem =
        new()
        {
            [AvalancheProblemType.NewSnow] = DrySnowKit,
            [AvalancheProblemType.WindSlab] = DrySnowKit,
            [AvalancheProblemType.PersistentWeakLayers] = DrySnowKit,
            [AvalancheProblemType.WetSnow] = [EquipmentItem.Headlamp],
            [AvalancheProblemType.GlidingSnow] = [],
        };

    private static readonly Dictionary<AvalancheProblemType, string> AdviceByProblem = new()
    {
        [AvalancheProblemType.GlidingSnow] =
            "Nessuna attrezzatura specifica: la difesa è evitare i pendii sotto le fessure di slittamento.",
    };

    public IReadOnlyList<EquipmentItem> Mandatory { get; } = MandatoryKit;

    public IReadOnlyList<EquipmentSuggestion> Suggestions { get; private init; } = [];

    public IReadOnlyList<EquipmentAdvice> Advice { get; private init; } = [];

    public bool IgnoresUnavailableSegments { get; private init; }

    public static EquipmentList For(IReadOnlyList<SegmentAssessment> segments)
    {
        var problems = ProblemTypesOf(segments);

        return new EquipmentList
        {
            Suggestions = SuggestionsFor(problems),
            Advice = AdviceFor(problems),
            IgnoresUnavailableSegments = segments.Any(segment => segment.Level == AttentionLevel.DataUnavailable),
        };
    }

    private static List<AvalancheProblemType> ProblemTypesOf(IReadOnlyList<SegmentAssessment> segments) =>
        [
            .. segments
                .SelectMany(segment => segment.Assessment?.MatchedProblems ?? [])
                .Select(problem => problem.Type)
                .Distinct(),
        ];

    private static List<EquipmentSuggestion> SuggestionsFor(List<AvalancheProblemType> problems) =>
        [
            .. problems
                .SelectMany(problem => SuggestedItemsByProblem[problem].Select(item => (Item: item, Problem: problem)))
                .GroupBy(pair => pair.Item, pair => pair.Problem)
                .Select(group => new EquipmentSuggestion(group.Key, [.. group])),
        ];

    private static List<EquipmentAdvice> AdviceFor(List<AvalancheProblemType> problems) =>
        [
            .. problems
                .Where(AdviceByProblem.ContainsKey)
                .Select(problem => new EquipmentAdvice(AdviceByProblem[problem], problem)),
        ];
}
