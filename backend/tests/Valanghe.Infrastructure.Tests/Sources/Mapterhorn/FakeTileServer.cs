using System.Collections.Concurrent;
using System.Net;

namespace Valanghe.Infrastructure.Tests.Sources.Mapterhorn;

internal sealed class FakeTileServer : HttpMessageHandler
{
    // Abbastanza lungo da far arrivare le richieste parallele, abbastanza breve da non rallentare troppo il caso sequenziale.
    private static readonly TimeSpan MaximumHoldTime = TimeSpan.FromSeconds(2);

    private readonly ConcurrentDictionary<Uri, byte[]> _tiles = [];
    private readonly ConcurrentQueue<Uri> _requestedUris = [];
    private readonly TaskCompletionSource _expectedConcurrencyReached = new(TaskCreationOptions.RunContinuationsAsynchronously);
    private readonly Lock _concurrencyLock = new();
    private int _expectedConcurrentRequests = 1;
    private int _requestsInFlight;

    public IReadOnlyList<Uri> RequestedUris => [.. _requestedUris];

    public int MaxConcurrentRequests { get; private set; }

    public void Serve(Uri tileUri, byte[] image) => _tiles[tileUri] = image;

    public void HoldResponsesUntilConcurrentRequestsReach(int requests) => _expectedConcurrentRequests = requests;

    public void ForgetRequests() => _requestedUris.Clear();

    protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
    {
        _requestedUris.Enqueue(request.RequestUri!);
        StartRequest();
        await Task.WhenAny(_expectedConcurrencyReached.Task, Task.Delay(MaximumHoldTime, cancellationToken));
        EndRequest();

        return _tiles.TryGetValue(request.RequestUri!, out var image)
            ? new HttpResponseMessage(HttpStatusCode.OK) { Content = new ByteArrayContent(image) }
            : new HttpResponseMessage(HttpStatusCode.NotFound);
    }

    private void StartRequest()
    {
        lock (_concurrencyLock)
        {
            _requestsInFlight++;
            MaxConcurrentRequests = Math.Max(MaxConcurrentRequests, _requestsInFlight);
            if (_requestsInFlight >= _expectedConcurrentRequests)
            {
                _expectedConcurrencyReached.TrySetResult();
            }
        }
    }

    private void EndRequest()
    {
        lock (_concurrencyLock)
        {
            _requestsInFlight--;
        }
    }
}
