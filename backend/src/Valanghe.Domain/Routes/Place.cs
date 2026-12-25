using Valanghe.Domain.Geography;

namespace Valanghe.Domain.Routes;

public sealed record Place
{
    public Place(string name, string detail, GeoPoint position)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(name);

        Name = name;
        Detail = detail;
        Position = position;
    }

    public string Name { get; }

    public string Detail { get; }

    public GeoPoint Position { get; }
}
