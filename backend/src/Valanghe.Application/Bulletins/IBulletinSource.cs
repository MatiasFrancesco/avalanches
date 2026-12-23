namespace Valanghe.Application.Bulletins;

public interface IBulletinSource
{
    Task<BulletinFetchResult> FetchAsync(DateOnly validityDate, CancellationToken cancellationToken);
}
