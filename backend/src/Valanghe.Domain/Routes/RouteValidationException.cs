namespace Valanghe.Domain.Routes;

public sealed class RouteValidationException : Exception
{
    public RouteValidationException(string errorCode, string message)
        : base(message)
    {
        ErrorCode = errorCode;
    }

    public string ErrorCode { get; }
}
