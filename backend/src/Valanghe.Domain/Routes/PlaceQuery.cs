namespace Valanghe.Domain.Routes;

public sealed record PlaceQuery
{
    private const int MinimumLength = 3;
    private const int MaximumLength = 200;
    private const string TooShortCode = "place-query-too-short";
    private const string TooLongCode = "place-query-too-long";

    public PlaceQuery(string text)
    {
        var trimmedText = text.Trim();
        if (trimmedText.Length < MinimumLength)
        {
            throw new PlaceQueryValidationException(TooShortCode, "Il testo da cercare deve avere almeno 3 caratteri.");
        }

        if (trimmedText.Length > MaximumLength)
        {
            throw new PlaceQueryValidationException(TooLongCode, "Il testo da cercare non può superare i 200 caratteri.");
        }

        Text = trimmedText;
    }

    public string Text { get; }
}
