using Microsoft.Extensions.Diagnostics.HealthChecks;

namespace Valanghe.Api.Dtos;

public sealed record HealthReportDto(
    HealthStatus Status,
    DateTimeOffset CheckedAt,
    IReadOnlyList<HealthComponentDto> Components)
{
    public static HealthReportDto From(HealthReport report, DateTimeOffset checkedAt)
    {
        ArgumentNullException.ThrowIfNull(report);

        var components = report.Entries
            .Select(entry => new HealthComponentDto(entry.Key, entry.Value.Status))
            .ToList();
        return new HealthReportDto(report.Status, checkedAt, components);
    }
}
