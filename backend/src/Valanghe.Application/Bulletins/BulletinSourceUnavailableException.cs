namespace Valanghe.Application.Bulletins;

public sealed class BulletinSourceUnavailableException : Exception
{
    public BulletinSourceUnavailableException()
    {
    }

    public BulletinSourceUnavailableException(string message)
        : base(message)
    {
    }

    public BulletinSourceUnavailableException(string message, Exception innerException)
        : base(message, innerException)
    {
    }
}
