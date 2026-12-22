using Microsoft.AspNetCore.Mvc;
using Valanghe.Api.Dtos;
using Valanghe.Application.Routes;

namespace Valanghe.Api.Controllers;

[ApiController]
[Route("api/outing-dates")]
public sealed class OutingDatesController(OutingDatesService outingDatesService) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType<OutingDatesDto>(StatusCodes.Status200OK)]
    public async Task<OutingDatesDto> Get(CancellationToken cancellationToken) =>
        OutingDatesDto.From(await outingDatesService.GetAsync(cancellationToken));
}
