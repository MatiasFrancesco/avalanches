using System.Text.RegularExpressions;

namespace Valanghe.Domain.Regions;

public sealed partial record MicroRegionId
{
    private MicroRegionId(string value) => Value = value;

    public string Value { get; }

    public static MicroRegionId Create(string value)
    {
        if (!EawsIdentifierFormat().IsMatch(value))
        {
            throw new ArgumentException($"'{value}' non è un identificativo EAWS di micro-region.", nameof(value));
        }

        return new MicroRegionId(value);
    }

    [GeneratedRegex("^[A-Z]{2}(-[0-9A-Z]{2,3})+$")]
    private static partial Regex EawsIdentifierFormat();
}
