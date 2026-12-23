using System.Net;
using Microsoft.Extensions.Options;
using Valanghe.Application.Bulletins;
using Valanghe.Infrastructure.Sources.Euregio;

namespace Valanghe.Infrastructure.Tests.Sources.Euregio;

public class CaamlBulletinSourceTests
{
    private static readonly DateOnly ValidityDate = new(2026, 12, 23);

    private static readonly EuregioOptions EuregioOptions = new()
    {
        BaseUrl = new Uri("https://static.example.test/bulletins/"),
        Language = "it",
    };

    [Fact]
    public async Task FetchAsync_RequestsDateUrlInConfiguredLanguage()
    {
        var handler = new StubHttpMessageHandler(HttpStatusCode.OK, EuregioFixtures.Read("single-region.json"));

        await SourceUsing(handler).FetchAsync(ValidityDate, TestContext.Current.CancellationToken);

        Assert.Equal(
            [new Uri("https://static.example.test/bulletins/2026-12-23/2026-12-23_EUREGIO_it_CAAMLv6.json")],
            handler.RequestedUris);
    }

    [Fact]
    public async Task FetchAsync_ReturnsTranslatedBulletin_WhenPublished()
    {
        var handler = new StubHttpMessageHandler(HttpStatusCode.OK, EuregioFixtures.Read("single-region.json"));

        var result = await SourceUsing(handler).FetchAsync(ValidityDate, TestContext.Current.CancellationToken);

        var published = Assert.IsType<BulletinFetchResult.Published>(result);
        Assert.Equal(ValidityDate, published.Bulletin.ValidityDate);
        Assert.Equal("IT-32-BZ-01", Assert.Single(published.Bulletin.Forecasts).RegionId.Value);
    }

    [Fact]
    public async Task FetchAsync_ReturnsNotPublished_On404()
    {
        var handler = new StubHttpMessageHandler(HttpStatusCode.NotFound);

        var result = await SourceUsing(handler).FetchAsync(ValidityDate, TestContext.Current.CancellationToken);

        Assert.IsType<BulletinFetchResult.NotPublished>(result);
    }

    [Fact]
    public async Task FetchAsync_Throws_OnServerError()
    {
        var source = SourceUsing(new StubHttpMessageHandler(HttpStatusCode.InternalServerError));

        await Assert.ThrowsAsync<BulletinSourceUnavailableException>(
            () => source.FetchAsync(ValidityDate, TestContext.Current.CancellationToken));
    }

    [Fact]
    public async Task FetchAsync_Throws_WhenHostIsUnreachable()
    {
        var source = SourceUsing(new UnreachableHttpMessageHandler());

        await Assert.ThrowsAsync<BulletinSourceUnavailableException>(
            () => source.FetchAsync(ValidityDate, TestContext.Current.CancellationToken));
    }

    [Fact]
    public async Task FetchAsync_Throws_WhenRequestTimesOut()
    {
        var source = SourceUsing(new TimingOutHttpMessageHandler());

        await Assert.ThrowsAsync<BulletinSourceUnavailableException>(
            () => source.FetchAsync(ValidityDate, TestContext.Current.CancellationToken));
    }

    [Fact]
    public async Task FetchAsync_Throws_OnInvalidCaaml()
    {
        var source = SourceUsing(new StubHttpMessageHandler(HttpStatusCode.OK, EuregioFixtures.Read("invalid-danger.json")));

        await Assert.ThrowsAsync<BulletinSourceUnavailableException>(
            () => source.FetchAsync(ValidityDate, TestContext.Current.CancellationToken));
    }

    private static CaamlBulletinSource SourceUsing(HttpMessageHandler handler) =>
        new(new HttpClient(handler), Options.Create(EuregioOptions));
}
