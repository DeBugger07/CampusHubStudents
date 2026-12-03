namespace CampusHub.Domain.Common;

/// <summary>
/// Small helpers so entities can protect their own invariants in one line (DRY).
/// </summary>
public static class Guard
{
    public static string AgainstNullOrWhiteSpace(string? value, string fieldName)
    {
        if (string.IsNullOrWhiteSpace(value))
        {
            throw new DomainException($"{fieldName} is required.");
        }

        return value.Trim();
    }

    public static int AgainstOutOfRange(int value, int min, int max, string fieldName)
    {
        if (value < min || value > max)
        {
            throw new DomainException($"{fieldName} must be between {min} and {max}.");
        }

        return value;
    }
}
