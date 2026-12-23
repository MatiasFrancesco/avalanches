namespace Valanghe.Infrastructure.Tests.Sources;

internal sealed class UnreachableHttpMessageHandler : HttpMessageHandler
{
    protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken) =>
        throw new HttpRequestException("Host non raggiungibile.");
}
