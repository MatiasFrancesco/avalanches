using Valanghe.Domain.Bulletins;

namespace Valanghe.Application.Bulletins;

public abstract record BulletinFetchResult
{
    private BulletinFetchResult()
    {
    }

    public sealed record Published(Bulletin Bulletin) : BulletinFetchResult;

    public sealed record NotPublished : BulletinFetchResult;
}
