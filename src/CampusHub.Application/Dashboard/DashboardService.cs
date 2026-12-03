using CampusHub.Application.Departments;
using CampusHub.Application.Students;
using CampusHub.Domain.Students;

namespace CampusHub.Application.Dashboard;

internal sealed class DashboardService : IDashboardService
{
    private const int RecentStudentCount = 5;

    private readonly IStudentRepository _studentRepository;
    private readonly IDepartmentRepository _departmentRepository;

    public DashboardService(IStudentRepository studentRepository, IDepartmentRepository departmentRepository)
    {
        _studentRepository = studentRepository;
        _departmentRepository = departmentRepository;
    }

    public async Task<DashboardSummaryDto> GetSummaryAsync(CancellationToken cancellationToken = default)
    {
        var departments = await _departmentRepository.ListAsync(cancellationToken);
        var countsByDepartment = await _studentRepository.CountByDepartmentAsync(cancellationToken);
        var countsByStatus = await _studentRepository.CountByStatusAsync(cancellationToken);
        var recentStudents = await _studentRepository.GetRecentAsync(RecentStudentCount, cancellationToken);

        var departmentNames = departments.ToDictionary(department => department.Id, department => department.Name);

        var headcounts = departments
            .Select(department => new DepartmentHeadcountDto(
                department.Id,
                department.Code,
                department.Name,
                countsByDepartment.GetValueOrDefault(department.Id)))
            .OrderByDescending(headcount => headcount.StudentCount)
            .ToList();

        return new DashboardSummaryDto(
            TotalStudents: countsByStatus.Values.Sum(),
            ActiveStudents: countsByStatus.GetValueOrDefault(StudentStatus.Active),
            SuspendedStudents: countsByStatus.GetValueOrDefault(StudentStatus.Suspended),
            GraduatedStudents: countsByStatus.GetValueOrDefault(StudentStatus.Graduated),
            TotalDepartments: departments.Count,
            Headcounts: headcounts,
            RecentStudents: recentStudents
                .Select(student => student.ToDto(departmentNames.GetValueOrDefault(student.DepartmentId, "Unknown")))
                .ToList());
    }
}
