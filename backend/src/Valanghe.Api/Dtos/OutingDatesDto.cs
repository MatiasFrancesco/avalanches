using Valanghe.Application.Routes;

namespace Valanghe.Api.Dtos;

public sealed record OutingDatesDto(DateOnly ProposedDate, IReadOnlyList<OutingDateDto> Dates)
{
    public static OutingDatesDto From(OutingDates outingDates) =>
        new(outingDates.ProposedDate, [.. outingDates.Dates.Select(OutingDateDto.From)]);
}
