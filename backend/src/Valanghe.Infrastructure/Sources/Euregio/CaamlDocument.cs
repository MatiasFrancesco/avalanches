namespace Valanghe.Infrastructure.Sources.Euregio;

internal sealed record CaamlDocument(IReadOnlyList<CaamlBulletin> Bulletins);

internal sealed record CaamlBulletin(
    DateTimeOffset PublicationTime,
    CaamlValidTime ValidTime,
    bool Unscheduled,
    IReadOnlyList<CaamlRegion> Regions,
    IReadOnlyList<CaamlDangerRating> DangerRatings,
    IReadOnlyList<CaamlAvalancheProblem> AvalancheProblems);

internal sealed record CaamlValidTime(DateTimeOffset StartTime, DateTimeOffset EndTime);

internal sealed record CaamlRegion(string RegionId, string Name);

internal sealed record CaamlDangerRating(string MainValue, CaamlElevation? Elevation, string ValidTimePeriod);

internal sealed record CaamlAvalancheProblem(
    string ProblemType,
    CaamlElevation? Elevation,
    IReadOnlyList<string>? Aspects,
    string ValidTimePeriod);

internal sealed record CaamlElevation(string? LowerBound, string? UpperBound);
