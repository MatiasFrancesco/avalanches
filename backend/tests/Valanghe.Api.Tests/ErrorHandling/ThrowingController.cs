using System.Diagnostics.CodeAnalysis;
using Microsoft.AspNetCore.Mvc;

namespace Valanghe.Api.Tests.ErrorHandling;

[ApiController]
[Route(Route)]
public sealed class ThrowingController : ControllerBase
{
    public const string Route = "api/test/throw";
    public const string SecretMessage = "internal detail that must not leak";

    [HttpGet]
    [SuppressMessage("Performance", "CA1822", Justification = "MVC actions must be instance methods.")]
    public IActionResult Throw() => throw new InvalidOperationException(SecretMessage);
}
