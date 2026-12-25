using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.Extensions.Options;
using Valanghe.Application.Routes;
using Valanghe.Domain.Routes;

namespace Valanghe.Infrastructure.Sources.Geoapify;

public sealed class GeoapifyPlaceFinder(HttpClient httpClient, IOptions<GeoapifyOptions> options) : IPlaceFinder
{
    public async Task<IReadOnlyList<Place>> FindAsync(PlaceQuery query, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(options.Value.ApiKey))
        {
            throw new PlaceSearchUnavailableException("La chiave di Geoapify non è configurata.");
        }

        try
        {
            var document = await httpClient.GetFromJsonAsync<GeoapifyDocument>(AutocompleteUri(query), cancellationToken);
            return document!.ToPlaces();
        }
        catch (HttpRequestException exception)
        {
            throw new PlaceSearchUnavailableException("Geoapify non è raggiungibile o ha rifiutato la richiesta.", exception);
        }
        catch (TaskCanceledException exception) when (exception.InnerException is TimeoutException)
        {
            throw new PlaceSearchUnavailableException("Geoapify non ha risposto in tempo.", exception);
        }
        catch (JsonException exception)
        {
            throw new PlaceSearchUnavailableException("La risposta di Geoapify non è nel formato atteso.", exception);
        }
    }

    private Uri AutocompleteUri(PlaceQuery query)
    {
        var text = Uri.EscapeDataString(query.Text);
        var bias = Uri.EscapeDataString($"rect:{options.Value.PreferredArea}");
        var apiKey = Uri.EscapeDataString(options.Value.ApiKey);
        return new Uri(
            options.Value.BaseUrl,
            $"geocode/autocomplete?text={text}&lang={options.Value.Language}&limit={options.Value.ResultLimit}&format=json&bias={bias}&apiKey={apiKey}");
    }
}
