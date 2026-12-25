namespace Valanghe.Domain.Routes;

public sealed class PlaceQueryValidationException : Exception
{
    public PlaceQueryValidationException(string errorCode, string message)
        : base(message)
    {
        ErrorCode = errorCode;
    }

    public string ErrorCode { get; }
}
