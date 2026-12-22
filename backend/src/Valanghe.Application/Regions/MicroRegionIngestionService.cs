namespace Valanghe.Application.Regions;

public sealed class MicroRegionIngestionService
{
    private readonly IMicroRegionSource _source;
    private readonly IMicroRegionRepository _repository;

    public MicroRegionIngestionService(IMicroRegionSource source, IMicroRegionRepository repository)
    {
        _source = source;
        _repository = repository;
    }

    public async Task EnsureLoadedAsync(CancellationToken cancellationToken)
    {
        if (await _repository.AnyAsync(cancellationToken))
        {
            return;
        }

        var regions = await _source.FetchAsync(cancellationToken);
        await _repository.SaveAllAsync(regions, cancellationToken);
    }
}
