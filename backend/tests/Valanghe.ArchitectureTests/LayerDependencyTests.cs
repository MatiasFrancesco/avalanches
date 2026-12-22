using ArchUnitNET.xUnitV3;
using static ArchUnitNET.Fluent.ArchRuleDefinition;

namespace Valanghe.ArchitectureTests;

public sealed class LayerDependencyTests
{
    private const string InfrastructureNamespace = "Valanghe.Infrastructure";
    private const string ApiNamespace = "Valanghe.Api";
    private const string ControllersNamespace = "Valanghe.Api.Controllers";

    [Fact]
    public void Infrastructure_DoesNotDependOnApi()
    {
        Types().That().ResideInNamespaceOrBelow(InfrastructureNamespace)
            .Should().NotDependOnAnyTypesThat().ResideInNamespaceOrBelow(ApiNamespace)
            .Because("Infrastructure implements inner-layer abstractions and must not know the presentation layer")
            .Check(ArchitectureFixture.Architecture);
    }

    [Fact]
    public void Controllers_DoNotDependOnInfrastructure()
    {
        Types().That().ResideInNamespaceOrBelow(ControllersNamespace)
            .Should().NotDependOnAnyTypesThat().ResideInNamespaceOrBelow(InfrastructureNamespace)
            .Because("controllers reach infrastructure only through abstractions wired in the composition root")
            .Check(ArchitectureFixture.Architecture);
    }
}
