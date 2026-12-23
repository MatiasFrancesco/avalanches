using Valanghe.Domain.Bulletins;

namespace Valanghe.Api.Dtos;

public sealed record DangerLevelDto(int Value, string Label)
{
    public static DangerLevelDto From(DangerLevel dangerLevel) => new(dangerLevel.Value, dangerLevel.Label);
}
