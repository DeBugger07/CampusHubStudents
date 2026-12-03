using CampusHub.Domain.Departments;

namespace CampusHub.Application.Departments;

internal static class DepartmentMappings
{
    public static DepartmentDto ToDto(this Department department, int studentCount) =>
        new(
            department.Id,
            department.Name,
            department.Code,
            department.HeadOfDepartment,
            studentCount);
}
