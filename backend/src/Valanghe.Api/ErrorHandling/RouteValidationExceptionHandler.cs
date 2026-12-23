using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using Valanghe.Domain.Routes;

namespace Valanghe.Api.ErrorHandling;

public sealed class RouteValidationExceptionHandler(IProblemDetailsService problemDetailsService) : IExceptionHandler
{
    private const string ProblemTypeBaseUri = "https://valanghe.local/problems/";
    private const string ErrorCodeExtension = "errorCode";

    public async ValueTask<bool> TryHandleAsync(HttpContext httpContext, Exception exception, CancellationToken cancellationToken)
    {
        if (exception is not RouteValidationException validationException)
        {
            return false;
        }

        httpContext.Response.StatusCode = StatusCodes.Status400BadRequest;
        return await problemDetailsService.TryWriteAsync(new ProblemDetailsContext
        {
            HttpContext = httpContext,
            Exception = exception,
            ProblemDetails = new ProblemDetails
            {
                Status = StatusCodes.Status400BadRequest,
                Type = ProblemTypeBaseUri + validationException.ErrorCode,
                Detail = validationException.Message,
                Extensions = { [ErrorCodeExtension] = validationException.ErrorCode },
            },
        });
    }
}
