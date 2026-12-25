using Microsoft.AspNetCore.Mvc;

namespace Valanghe.Api.ErrorHandling;

/// <summary>Risposta ProblemDetails (RFC 9457) con il codice stabile previsto dai contratti.</summary>
internal sealed record ErrorCodeProblem(int StatusCode, string ErrorCode, string Detail)
{
    private const string ProblemTypeBaseUri = "https://valanghe.local/problems/";
    private const string ErrorCodeExtension = "errorCode";

    public ValueTask<bool> TryWriteAsync(IProblemDetailsService problemDetailsService, HttpContext httpContext)
    {
        httpContext.Response.StatusCode = StatusCode;
        return problemDetailsService.TryWriteAsync(new ProblemDetailsContext
        {
            HttpContext = httpContext,
            ProblemDetails = new ProblemDetails
            {
                Status = StatusCode,
                Type = ProblemTypeBaseUri + ErrorCode,
                Detail = Detail,
                Extensions = { [ErrorCodeExtension] = ErrorCode },
            },
        });
    }
}
