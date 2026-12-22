using Valanghe.Domain.Bulletins;

namespace Valanghe.Api.Dtos;

public sealed record BulletinInfoDto(
    string SourceName,
    Uri SourceUrl,
    string License,
    DateTimeOffset PublishedAt,
    DateTimeOffset ValidFrom,
    DateTimeOffset ValidUntil,
    bool IsExpired)
{
    public static BulletinInfoDto From(Bulletin bulletin, bool isExpired) =>
        new(
            bulletin.Source.Name,
            bulletin.Source.BulletinPageFor(bulletin.ValidityDate),
            bulletin.Source.License,
            bulletin.PublishedAt,
            bulletin.ValidFrom,
            bulletin.ValidUntil,
            isExpired);
}
