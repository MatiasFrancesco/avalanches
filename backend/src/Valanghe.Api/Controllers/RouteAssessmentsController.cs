using Microsoft.AspNetCore.Mvc;
using Valanghe.Api.Dtos;
using Valanghe.Application.Routes;

namespace Valanghe.Api.Controllers;

[ApiController]
[Route("api/route-assessments")]
public sealed class RouteAssessmentsController(RouteAssessmentService routeAssessmentService) : ControllerBase
{
    [HttpPost]
    [ProducesResponseType<RouteAssessmentDto>(StatusCodes.Status200OK)]
    [ProducesResponseType<ProblemDetails>(StatusCodes.Status400BadRequest, "application/problem+json")]
    public async Task<RouteAssessmentDto> Post(RouteAssessmentRequestDto request, CancellationToken cancellationToken)
    {
        var assessment = await routeAssessmentService.AssessAsync(
            request.OutingDate, [.. request.Points.Select(point => point.ToGeoPoint())], cancellationToken);
        return RouteAssessmentDto.From(assessment);
    }
}
