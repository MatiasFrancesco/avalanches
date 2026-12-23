using Valanghe.Domain.Bulletins;

namespace Valanghe.Domain.Routes;

public sealed record EquipmentSuggestion(EquipmentItem Item, IReadOnlyList<AvalancheProblemType> MotivatedBy);
