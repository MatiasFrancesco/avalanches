using Microsoft.AspNetCore.Diagnostics;
using Valanghe.Domain.Routes;

namespace Valanghe.Api.ErrorHandling;

public sealed class PlaceQueryValidationExceptionHandler(IProblemDetailsService problemDetailsService) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(HttpContext httpContext, Exception exception, CancellationToken cancellationToken)
    {
        if (exception is not PlaceQueryValidationException validationException)
        {
            return false;
        }

        var problem = new ErrorCodeProblem(
            StatusCodes.Status400BadRequest, validationException.ErrorCode, validationException.Message);
        return await problem.TryWriteAsync(problemDetailsService, httpContext);
    }
}
