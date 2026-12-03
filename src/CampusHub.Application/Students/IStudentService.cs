using CampusHub.Application.Common.Models;

namespace CampusHub.Application.Students;

public interface IStudentService
{
    Task<PagedResult<StudentDto>> SearchAsync(StudentQuery query, CancellationToken cancellationToken = default);

    Task<StudentDto> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);

    Task<StudentDto> CreateAsync(CreateStudentRequest request, CancellationToken cancellationToken = default);

    Task<StudentDto> UpdateAsync(Guid id, UpdateStudentRequest request, CancellationToken cancellationToken = default);

    Task DeleteAsync(Guid id, CancellationToken cancellationToken = default);

    Task<StudentDto> PromoteAsync(Guid id, CancellationToken cancellationToken = default);

    Task<StudentDto> SuspendAsync(Guid id, CancellationToken cancellationToken = default);

    Task<StudentDto> ReactivateAsync(Guid id, CancellationToken cancellationToken = default);

    Task<StudentDto> GraduateAsync(Guid id, CancellationToken cancellationToken = default);
}
