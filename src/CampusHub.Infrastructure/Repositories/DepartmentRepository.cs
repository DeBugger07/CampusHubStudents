using CampusHub.Application.Departments;
using CampusHub.Domain.Departments;
using CampusHub.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CampusHub.Infrastructure.Repositories;

internal sealed class DepartmentRepository : IDepartmentRepository
{
    private readonly CampusHubDbContext _dbContext;

    public DepartmentRepository(CampusHubDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    private DbSet<Department> Departments => _dbContext.Set<Department>();

    public async Task<IReadOnlyList<Department>> ListAsync(CancellationToken cancellationToken) =>
        await Departments.AsNoTracking().ToListAsync(cancellationToken);

    public Task<Department?> GetByIdAsync(Guid id, CancellationToken cancellationToken) =>
        Departments.FirstOrDefaultAsync(department => department.Id == id, cancellationToken);

    public Task<bool> ExistsAsync(Guid id, CancellationToken cancellationToken) =>
        Departments.AnyAsync(department => department.Id == id, cancellationToken);

    public Task<bool> CodeExistsAsync(string code, Guid? excludeId, CancellationToken cancellationToken)
    {
        var normalizedCode = code.Trim().ToUpperInvariant();

        return Departments.AnyAsync(
            department => department.Code == normalizedCode && department.Id != excludeId,
            cancellationToken);
    }

    public void Add(Department department) => Departments.Add(department);

    public void Remove(Department department) => Departments.Remove(department);

    public Task SaveChangesAsync(CancellationToken cancellationToken) =>
        _dbContext.SaveChangesAsync(cancellationToken);
}
