namespace Valanghe.Domain.Bulletins;

public sealed record TerrainAssessment(AttentionLevel Level, DangerLevel DangerLevel, bool IsDiffuseHighDanger = false)
{
    public DayPeriod DangerLevelPeriod { get; init; }

    public IReadOnlyList<AvalancheProblem> MatchedProblems { get; init; } = [];

    public bool DangerVariesDuringDay { get; init; }

    public bool UsesTreelineEstimate { get; init; }
}
