using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Diagnostics.HealthChecks;
using Valanghe.Api.Dtos;

namespace Valanghe.Api.Controllers;

[ApiController]
[Route("api/health")]
public sealed class HealthController(HealthCheckService healthCheckService, TimeProvider timeProvider) : ControllerBase
{
    [HttpGet]
    [ProducesResponseType<HealthReportDto>(StatusCodes.Status200OK)]
    [ProducesResponseType<HealthReportDto>(StatusCodes.Status503ServiceUnavailable)]
    public async Task<ActionResult<HealthReportDto>> Get(CancellationToken cancellationToken)
    {
        var report = await healthCheckService.CheckHealthAsync(cancellationToken);

        var reportDto = HealthReportDto.From(report, timeProvider.GetUtcNow());
        return StatusCode(ToHttpStatusCode(report.Status), reportDto);
    }

    private static int ToHttpStatusCode(HealthStatus status) =>
        status == HealthStatus.Unhealthy
            ? StatusCodes.Status503ServiceUnavailable
            : StatusCodes.Status200OK;
}
