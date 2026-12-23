namespace Valanghe.Infrastructure.Tests.Sources;

// Riproduce come HttpClient segnala il superamento di HttpClient.Timeout.
internal sealed class TimingOutHttpMessageHandler : HttpMessageHandler
{
    protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken) =>
        throw new TaskCanceledException("Timeout della richiesta.", new TimeoutException());
}
