using CampusHub.Domain.Students;

namespace CampusHub.Application.Students;

internal static class StudentMappings
{
    public static StudentDto ToDto(this Student student, string departmentName) =>
        new(
            student.Id,
            student.RollNumber,
            student.FirstName,
            student.LastName,
            student.FullName,
            student.Email,
            student.DepartmentId,
            departmentName,
            student.Semester,
            student.Status,
            student.CreatedAtUtc);
}
