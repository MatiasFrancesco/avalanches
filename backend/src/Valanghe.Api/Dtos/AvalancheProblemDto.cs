using Valanghe.Domain.Bulletins;

namespace Valanghe.Api.Dtos;

// Le esposizioni sono stringhe e non enum: il contratto le vuole maiuscole ("NE"), non in camelCase.
public sealed record AvalancheProblemDto(
    AvalancheProblemType Type,
    IReadOnlyList<string> Aspects,
    ElevationBandDto Elevation,
    DayPeriod Period)
{
    public static AvalancheProblemDto From(AvalancheProblem problem) =>
        new(
            problem.Type,
            [.. problem.Aspects.Aspects.Order().Select(aspect => aspect.ToString())],
            ElevationBandDto.From(problem.Elevation),
            problem.Period);
}
