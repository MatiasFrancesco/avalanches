namespace Valanghe.Infrastructure.Ingestion;

public sealed class IngestionOptions
{
    public required TimeSpan Interval { get; init; }
}
