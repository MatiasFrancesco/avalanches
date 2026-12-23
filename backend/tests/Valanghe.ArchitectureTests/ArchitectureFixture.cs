using ArchUnitNET.Loader;
using Architecture = ArchUnitNET.Domain.Architecture;

namespace Valanghe.ArchitectureTests;

public static class ArchitectureFixture
{
    public static readonly Architecture Architecture = new ArchLoader()
        .LoadAssemblies(
            typeof(Domain.Geography.GeoPoint).Assembly,
            typeof(Application.Bulletins.IBulletinSource).Assembly,
            typeof(Infrastructure.DependencyInjection).Assembly,
            typeof(Program).Assembly)
        .Build();
}
