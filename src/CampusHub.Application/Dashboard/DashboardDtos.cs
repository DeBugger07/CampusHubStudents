using CampusHub.Application.Students;

namespace CampusHub.Application.Dashboard;

public sealed record DashboardSummaryDto(
    int TotalStudents,
    int ActiveStudents,
    int SuspendedStudents,
    int GraduatedStudents,
    int TotalDepartments,
    IReadOnlyList<DepartmentHeadcountDto> Headcounts,
    IReadOnlyList<StudentDto> RecentStudents);

public sealed record DepartmentHeadcountDto(Guid DepartmentId, string DepartmentCode, string DepartmentName, int StudentCount);
