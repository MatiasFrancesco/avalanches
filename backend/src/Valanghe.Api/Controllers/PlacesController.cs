using Microsoft.AspNetCore.Mvc;
using Valanghe.Api.Dtos;
using Valanghe.Application.Routes;

namespace Valanghe.Api.Controllers;

[ApiController]
[Route("api/places")]
public sealed class PlacesController(PlaceSearchService placeSearchService) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType<PlacesDto>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status400BadRequest, "application/problem+json")]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status503ServiceUnavailable, "application/problem+json")]
    // Un testo assente segue la stessa regola di uno troppo corto, così l'errore ha sempre il suo codice.
    public async Task<PlacesDto> Get(string? text, CancellationToken cancellationToken) =>
        PlacesDto.From(await placeSearchService.SearchAsync(text ?? string.Empty, cancellationToken));
}
