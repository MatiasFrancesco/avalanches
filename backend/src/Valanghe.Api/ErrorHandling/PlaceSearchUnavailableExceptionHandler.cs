using Microsoft.AspNetCore.Diagnostics;
using Valanghe.Application.Routes;

namespace Valanghe.Api.ErrorHandling;

public sealed partial class PlaceSearchUnavailableExceptionHandler(
    IProblemDetailsService problemDetailsService,
    ILogger<PlaceSearchUnavailableExceptionHandler> logger) : IExceptionHandler
{
    private static readonly ErrorCodeProblem PlaceSearchUnavailable = new(
        StatusCodes.Status503ServiceUnavailable,
        "place-search-unavailable",
        "La ricerca dei luoghi non è disponibile in questo momento.");

    public async ValueTask<bool> TryHandleAsync(HttpContext httpContext, Exception exception, CancellationToken cancellationToken)
    {
        if (exception is not PlaceSearchUnavailableException)
        {
            return false;
        }

        LogPlaceSearchUnavailable(exception);
        return await PlaceSearchUnavailable.TryWriteAsync(problemDetailsService, httpContext);
    }

    [LoggerMessage(Level = LogLevel.Error, Message = "Ricerca dei luoghi non disponibile.")]
    private partial void LogPlaceSearchUnavailable(Exception exception);
}
