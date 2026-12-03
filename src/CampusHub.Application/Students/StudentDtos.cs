using CampusHub.Domain.Students;

namespace CampusHub.Application.Students;

public sealed record StudentDto(
    Guid Id,
    string RollNumber,
    string FirstName,
    string LastName,
    string FullName,
    string Email,
    Guid DepartmentId,
    string DepartmentName,
    int Semester,
    StudentStatus Status,
    DateTime CreatedAtUtc);

public sealed record CreateStudentRequest(
    string FirstName,
    string LastName,
    string Email,
    string RollNumber,
    Guid DepartmentId,
    int Semester);

/// <summary>Roll number is not here on purpose: it never changes after admission.</summary>
public sealed record UpdateStudentRequest(
    string FirstName,
    string LastName,
    string Email,
    Guid DepartmentId,
    int Semester);

/// <summary>Filters and paging for the student list. Bound from the query string.</summary>
public sealed class StudentQuery
{
    public const int MaxPageSize = 50;

    public string? Search { get; init; }

    public Guid? DepartmentId { get; init; }

    public StudentStatus? Status { get; init; }

    public int Page { get; init; } = 1;

    public int PageSize { get; init; } = 10;
}
