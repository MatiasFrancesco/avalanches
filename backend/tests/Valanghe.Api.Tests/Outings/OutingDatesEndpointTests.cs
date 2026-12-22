using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Time.Testing;
using Valanghe.Api.Tests.Infrastructure;
using Valanghe.Application.Bulletins;

namespace Valanghe.Api.Tests.Outings;

public sealed class OutingDatesEndpointTests(ApiFactory factory) : IClassFixture<ApiFactory>
{
    private const string OutingDatesPath = "/api/outing-dates";
    private static readonly DateOnly Today = new(2026, 12, 22);
    private static readonly DateTimeOffset Now = new(2026, 12, 22, 9, 0, 0, TimeSpan.Zero);

    private readonly InMemoryBulletinRepository _bulletins = new();

    [Fact]
    public async Task GetOutingDates_ReturnsTwoDatesAndProposedDate()
    {
        var cancellationToken = TestContext.Current.CancellationToken;
        await _bulletins.SaveAsync(ApiBulletins.WindSlabAbove2200(Today), cancellationToken);
        using var client = CreateClient();

        var outingDates = await client.GetFromJsonAsync<JsonElement>(OutingDatesPath, cancellationToken);

        Assert.Equal("2026-12-22", outingDates.GetProperty("proposedDate").GetString());
        var dates = outingDates.GetProperty("dates");
        Assert.Equal(["2026-12-22", "2026-12-23"], dates.EnumerateArray().Select(date => date.GetProperty("date").GetString()));
        var todayBulletin = dates[0].GetProperty("bulletin");
        Assert.Equal("Euregio Tirolo – Alto Adige – Trentino", todayBulletin.GetProperty("sourceName").GetString());
        Assert.Equal("https://avalanche.report/bulletin/2026-12-22", todayBulletin.GetProperty("sourceUrl").GetString());
        Assert.Equal("CC BY 4.0", todayBulletin.GetProperty("license").GetString());
        Assert.Equal(new DateTimeOffset(2026, 12, 21, 16, 0, 0, TimeSpan.Zero), todayBulletin.GetProperty("publishedAt").GetDateTimeOffset());
        Assert.Equal(new DateTimeOffset(2026, 12, 21, 16, 0, 0, TimeSpan.Zero), todayBulletin.GetProperty("validFrom").GetDateTimeOffset());
        Assert.Equal(new DateTimeOffset(2026, 12, 22, 16, 0, 0, TimeSpan.Zero), todayBulletin.GetProperty("validUntil").GetDateTimeOffset());
        Assert.False(todayBulletin.GetProperty("isExpired").GetBoolean());
        Assert.Equal(JsonValueKind.Null, dates[1].GetProperty("bulletin").ValueKind);
    }

    private HttpClient CreateClient() =>
        factory.WithWebHostBuilder(builder => builder.ConfigureTestServices(services =>
        {
            services.AddSingleton<IBulletinRepository>(_bulletins);
            services.AddSingleton<TimeProvider>(new FakeTimeProvider(Now));
        })).CreateClient();
}
