using Valanghe.Domain.Bulletins;

namespace Valanghe.Api.Dtos;

// Proprietà esplicite: un dizionario con chiavi enum non verrebbe serializzato in camelCase come vuole il contratto.
public sealed record CountsByLevelDto(int Critical, int ToEvaluate, int NoMatch, int DataUnavailable)
{
    public static CountsByLevelDto From(IReadOnlyDictionary<AttentionLevel, int> countsByLevel) =>
        new(
            countsByLevel[AttentionLevel.Critical],
            countsByLevel[AttentionLevel.ToEvaluate],
            countsByLevel[AttentionLevel.NoMatch],
            countsByLevel[AttentionLevel.DataUnavailable]);
}
