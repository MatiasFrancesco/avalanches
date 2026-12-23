using Valanghe.Application.Routes;

namespace Valanghe.Api.Dtos;

public sealed record OutingDateDto(DateOnly Date, BulletinInfoDto? Bulletin)
{
    public static OutingDateDto From(OutingDateOption option) =>
        new(
            option.Date,
            option.Bulletin is null ? null : BulletinInfoDto.From(option.Bulletin, option.IsBulletinExpired));
}
