namespace Valanghe.Application.Routes;

public sealed class PlaceSearchUnavailableException : Exception
{
    public PlaceSearchUnavailableException()
    {
    }

    public PlaceSearchUnavailableException(string message)
        : base(message)
    {
    }

    public PlaceSearchUnavailableException(string message, Exception innerException)
        : base(message, innerException)
    {
    }
}
