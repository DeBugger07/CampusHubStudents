using CampusHub.Domain.Departments;

namespace CampusHub.Application.Departments;

/// <summary>
/// Defined here (Application), implemented in Infrastructure.
/// That is Dependency Inversion: the use case owns the contract, EF Core plugs into it.
/// </summary>
public interface IDepartmentRepository
{
    Task<IReadOnlyList<Department>> ListAsync(CancellationToken cancellationToken);

    Task<Department?> GetByIdAsync(Guid id, CancellationToken cancellationToken);

    Task<bool> ExistsAsync(Guid id, CancellationToken cancellationToken);

    Task<bool> CodeExistsAsync(string code, Guid? excludeId, CancellationToken cancellationToken);

    void Add(Department department);

    void Remove(Department department);

    Task SaveChangesAsync(CancellationToken cancellationToken);
}
