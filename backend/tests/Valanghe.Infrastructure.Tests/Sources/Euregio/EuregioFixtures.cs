namespace Valanghe.Infrastructure.Tests.Sources.Euregio;

internal static class EuregioFixtures
{
    public static string Read(string fileName) =>
        File.ReadAllText(Path.Combine(AppContext.BaseDirectory, "Fixtures", "Euregio", fileName));
}
