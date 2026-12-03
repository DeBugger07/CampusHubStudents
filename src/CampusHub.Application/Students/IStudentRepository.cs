using CampusHub.Application.Common.Models;
using CampusHub.Domain.Students;

namespace CampusHub.Application.Students;

public interface IStudentRepository
{
    Task<Student?> GetByIdAsync(Guid id, CancellationToken cancellationToken);

    Task<PagedResult<Student>> SearchAsync(StudentQuery query, CancellationToken cancellationToken);

    Task<IReadOnlyList<Student>> GetRecentAsync(int count, CancellationToken cancellationToken);

    Task<bool> EmailExistsAsync(string email, Guid? excludeId, CancellationToken cancellationToken);

    Task<bool> RollNumberExistsAsync(string rollNumber, CancellationToken cancellationToken);

    Task<bool> AnyInDepartmentAsync(Guid departmentId, CancellationToken cancellationToken);

    /// <summary>Department id → number of students in it.</summary>
    Task<IReadOnlyDictionary<Guid, int>> CountByDepartmentAsync(CancellationToken cancellationToken);

    /// <summary>Status → number of students with that status.</summary>
    Task<IReadOnlyDictionary<StudentStatus, int>> CountByStatusAsync(CancellationToken cancellationToken);

    void Add(Student student);

    void Remove(Student student);

    Task SaveChangesAsync(CancellationToken cancellationToken);
}
