using Valanghe.Domain.Bulletins;

namespace Valanghe.Application.Bulletins;

public interface IBulletinRepository
{
    Task<Bulletin?> FindAsync(DateOnly validityDate, CancellationToken cancellationToken);

    Task SaveAsync(Bulletin bulletin, CancellationToken cancellationToken);
}
