namespace CampusHub.Application.Common.Exceptions;

/// <summary>
/// Thrown when a requested record does not exist. The API turns it into HTTP 404.
/// </summary>
public sealed class NotFoundException : Exception
{
    public NotFoundException(string entityName, Guid id)
        : base($"{entityName} with id '{id}' was not found.")
    {
    }
}
