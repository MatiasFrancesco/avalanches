using Valanghe.Domain.Bulletins;
using Valanghe.Domain.Routes;

namespace Valanghe.Api.Dtos;

public sealed record EquipmentDto(
    IReadOnlyList<EquipmentItem> Mandatory,
    IReadOnlyList<EquipmentSuggestionDto> Suggestions,
    IReadOnlyList<EquipmentAdviceDto> Advice,
    bool IgnoresUnavailableSegments)
{
    public static EquipmentDto From(EquipmentList equipment) =>
        new(
            equipment.Mandatory,
            [.. equipment.Suggestions.Select(EquipmentSuggestionDto.From)],
            [.. equipment.Advice.Select(EquipmentAdviceDto.From)],
            equipment.IgnoresUnavailableSegments);
}

public sealed record EquipmentSuggestionDto(EquipmentItem Item, IReadOnlyList<AvalancheProblemType> MotivatedBy)
{
    public static EquipmentSuggestionDto From(EquipmentSuggestion suggestion) => new(suggestion.Item, suggestion.MotivatedBy);
}

public sealed record EquipmentAdviceDto(string Text, AvalancheProblemType MotivatedBy)
{
    public static EquipmentAdviceDto From(EquipmentAdvice advice) => new(advice.Text, advice.MotivatedBy);
}
