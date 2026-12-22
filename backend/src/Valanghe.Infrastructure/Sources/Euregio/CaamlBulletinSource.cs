using System.Globalization;
using System.Net;
using System.Text.Json;
using Microsoft.Extensions.Options;
using Valanghe.Application.Bulletins;

namespace Valanghe.Infrastructure.Sources.Euregio;

public sealed class CaamlBulletinSource(HttpClient httpClient, IOptions<EuregioOptions> options) : IBulletinSource
{
    public async Task<BulletinFetchResult> FetchAsync(DateOnly validityDate, CancellationToken cancellationToken)
    {
        using var response = await RequestBulletinAsync(validityDate, cancellationToken);
        if (response.StatusCode == HttpStatusCode.NotFound)
            return new BulletinFetchResult.NotPublished();
        if (!response.IsSuccessStatusCode)
            throw new BulletinSourceUnavailableException($"Euregio ha risposto {(int)response.StatusCode} per il bollettino del {validityDate:yyyy-MM-dd}.");

        var caamlJson = await response.Content.ReadAsStringAsync(cancellationToken);
        try
        {
            return new BulletinFetchResult.Published(CaamlTranslator.Translate(caamlJson, validityDate));
        }
        catch (JsonException exception)
        {
            throw new BulletinSourceUnavailableException($"Il bollettino Euregio del {validityDate:yyyy-MM-dd} non è un CAAML valido.", exception);
        }
    }

    private async Task<HttpResponseMessage> RequestBulletinAsync(DateOnly validityDate, CancellationToken cancellationToken)
    {
        try
        {
            return await httpClient.GetAsync(BulletinUri(validityDate), cancellationToken);
        }
        catch (HttpRequestException exception)
        {
            throw new BulletinSourceUnavailableException($"Euregio non è raggiungibile per il bollettino del {validityDate:yyyy-MM-dd}.", exception);
        }
        catch (TaskCanceledException exception) when (exception.InnerException is TimeoutException)
        {
            throw new BulletinSourceUnavailableException($"Euregio non ha risposto in tempo per il bollettino del {validityDate:yyyy-MM-dd}.", exception);
        }
    }

    private Uri BulletinUri(DateOnly validityDate)
    {
        var date = validityDate.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
        return new Uri(options.Value.BaseUrl, $"{date}/{date}_EUREGIO_{options.Value.Language}_CAAMLv6.json");
    }
}
