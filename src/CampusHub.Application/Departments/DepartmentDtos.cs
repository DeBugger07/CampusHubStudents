namespace CampusHub.Application.Departments;

/// <summary>What the API returns. Never return the entity itself.</summary>
public sealed record DepartmentDto(
    Guid Id,
    string Name,
    string Code,
    string HeadOfDepartment,
    int StudentCount);

/// <summary>Used for both create and update: same fields, one validator (DRY).</summary>
public sealed record SaveDepartmentRequest(
    string Name,
    string Code,
    string HeadOfDepartment);
