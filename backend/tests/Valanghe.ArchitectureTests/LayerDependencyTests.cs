using ArchUnitNET.xUnitV3;
using static ArchUnitNET.Fluent.ArchRuleDefinition;

namespace Valanghe.ArchitectureTests;

public sealed class LayerDependencyTests
{
    private const string DomainNamespace = "Valanghe.Domain";
    private const string ApplicationNamespace = "Valanghe.Application";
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

    [Fact]
    public void Domain_DoesNotDependOnOtherLayers()
    {
        Types().That().ResideInNamespaceOrBelow(DomainNamespace)
            .Should().NotDependOnAnyTypesThat().ResideInNamespaceOrBelow(ApplicationNamespace)
            .AndShould().NotDependOnAnyTypesThat().ResideInNamespaceOrBelow(InfrastructureNamespace)
            .AndShould().NotDependOnAnyTypesThat().ResideInNamespaceOrBelow(ApiNamespace)
            .Because("the domain is the core of the onion and knows no outer layer")
            .Check(ArchitectureFixture.Architecture);
    }

    [Theory]
    [InlineData("Microsoft.EntityFrameworkCore")]
    [InlineData("Npgsql")]
    [InlineData("NetTopologySuite")]
    [InlineData("SkiaSharp")]
    [InlineData("Microsoft.AspNetCore")]
    public void Domain_DoesNotDependOnFrameworks(string frameworkNamespace)
    {
        Types().That().ResideInNamespaceOrBelow(DomainNamespace)
            .Should().NotDependOnAnyTypesThat().ResideInNamespaceOrBelow(frameworkNamespace)
            .Because("business rules stay free of persistence, geometry and web frameworks")
            .Check(ArchitectureFixture.Architecture);
    }

    [Fact]
    public void Application_DoesNotDependOnInfrastructureOrApi()
    {
        Types().That().ResideInNamespaceOrBelow(ApplicationNamespace)
            .Should().NotDependOnAnyTypesThat().ResideInNamespaceOrBelow(InfrastructureNamespace)
            .AndShould().NotDependOnAnyTypesThat().ResideInNamespaceOrBelow(ApiNamespace)
            .Because("use cases depend on ports, which the outer layers implement")
            .Check(ArchitectureFixture.Architecture);
    }

    [Theory]
    [InlineData(DomainNamespace)]
    [InlineData(ApplicationNamespace)]
    public void BulletinsContext_DoesNotDependOnRoutesContext(string layerNamespace)
    {
        Types().That().ResideInNamespaceOrBelow($"{layerNamespace}.Bulletins")
            .Should().NotDependOnAnyTypesThat().ResideInNamespaceOrBelow($"{layerNamespace}.Routes")
            .Because("bulletins are upstream of routes: a route evaluation reads bulletins, never the reverse")
            .Check(ArchitectureFixture.Architecture);
    }

    [Theory]
    [InlineData("Bulletins")]
    [InlineData("Regions")]
    [InlineData("Routes")]
    public void GeographyKernel_DoesNotDependOnBoundedContexts(string boundedContext)
    {
        Types().That().ResideInNamespaceOrBelow($"{DomainNamespace}.Geography")
            .Should().NotDependOnAnyTypesThat().ResideInNamespaceOrBelow($"{DomainNamespace}.{boundedContext}")
            .Because("the shared kernel is used by every bounded context and must not depend on any of them")
            .Check(ArchitectureFixture.Architecture);
    }
}
