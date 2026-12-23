using Valanghe.Domain.Geography;

namespace Valanghe.Domain.Bulletins;

public sealed class AspectSet
{
    public AspectSet(IEnumerable<Aspect> aspects)
    {
        Aspects = aspects.ToHashSet();
        if (Aspects.Count == 0)
        {
            throw new ArgumentException("Un insieme di esposizioni non può essere vuoto.", nameof(aspects));
        }
    }

    public static AspectSet All { get; } = new(Enum.GetValues<Aspect>());

    public IReadOnlySet<Aspect> Aspects { get; }

    public bool Contains(Aspect aspect) => Aspects.Contains(aspect);
}
