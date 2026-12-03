namespace CampusHub.Domain.Common;

/// <summary>
/// Thrown when a business rule is broken (e.g. "Student is already in the final semester").
/// The API turns it into HTTP 409 Conflict.
/// </summary>
public sealed class DomainException : Exception
{
    public DomainException(string message)
        : base(message)
    {
    }
}
