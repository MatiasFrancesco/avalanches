using Microsoft.Extensions.Diagnostics.HealthChecks;

namespace Valanghe.Api.Dtos;

public sealed record HealthComponentDto(string Name, HealthStatus Status);
