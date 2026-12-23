using System.Net;

namespace Valanghe.Infrastructure.Tests.Sources;

internal sealed class StubHttpMessageHandler(HttpStatusCode statusCode, string content = "") : HttpMessageHandler
{
    public List<Uri> RequestedUris { get; } = [];

    protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
    {
        RequestedUris.Add(request.RequestUri!);
        return Task.FromResult(new HttpResponseMessage(statusCode) { Content = new StringContent(content) });
    }
}
