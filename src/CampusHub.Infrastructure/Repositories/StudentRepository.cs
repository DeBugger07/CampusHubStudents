using CampusHub.Application.Common.Models;
using CampusHub.Application.Students;
using CampusHub.Domain.Students;
using CampusHub.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CampusHub.Infrastructure.Repositories;

internal sealed class StudentRepository : IStudentRepository
{
    private readonly CampusHubDbContext _dbContext;

    public StudentRepository(CampusHubDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    private DbSet<Student> Students => _dbContext.Set<Student>();

    public Task<Student?> GetByIdAsync(Guid id, CancellationToken cancellationToken) =>
        Students.FirstOrDefaultAsync(student => student.Id == id, cancellationToken);

    public async Task<PagedResult<Student>> SearchAsync(StudentQuery query, CancellationToken cancellationToken)
    {
        var students = Students.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(query.Search))
        {
            var term = query.Search.Trim().ToLower();
            students = students.Where(student =>
                student.FirstName.ToLower().Contains(term)
                || student.LastName.ToLower().Contains(term)
                || student.Email.Contains(term)
                || student.RollNumber.ToLower().Contains(term));
        }

        if (query.DepartmentId is { } departmentId)
        {
            students = students.Where(student => student.DepartmentId == departmentId);
        }

        if (query.Status is { } status)
        {
            students = students.Where(student => student.Status == status);
        }

        var totalCount = await students.CountAsync(cancellationToken);

        var items = await students
            .OrderBy(student => student.RollNumber)
            .Skip((query.Page - 1) * query.PageSize)
            .Take(query.PageSize)
            .ToListAsync(cancellationToken);

        return new PagedResult<Student>(items, query.Page, query.PageSize, totalCount);
    }

    public async Task<IReadOnlyList<Student>> GetRecentAsync(int count, CancellationToken cancellationToken) =>
        await Students
            .AsNoTracking()
            .OrderByDescending(student => student.CreatedAtUtc)
            .ThenByDescending(student => student.RollNumber)
            .Take(count)
            .ToListAsync(cancellationToken);

    public Task<bool> EmailExistsAsync(string email, Guid? excludeId, CancellationToken cancellationToken)
    {
        var normalizedEmail = email.Trim().ToLowerInvariant();

        return Students.AnyAsync(
            student => student.Email == normalizedEmail && student.Id != excludeId,
            cancellationToken);
    }

    public Task<bool> RollNumberExistsAsync(string rollNumber, CancellationToken cancellationToken)
    {
        var normalizedRollNumber = rollNumber.Trim().ToUpperInvariant();
        return Students.AnyAsync(student => student.RollNumber == normalizedRollNumber, cancellationToken);
    }

    public Task<bool> AnyInDepartmentAsync(Guid departmentId, CancellationToken cancellationToken) =>
        Students.AnyAsync(student => student.DepartmentId == departmentId, cancellationToken);

    public async Task<IReadOnlyDictionary<Guid, int>> CountByDepartmentAsync(CancellationToken cancellationToken) =>
        await Students
            .GroupBy(student => student.DepartmentId)
            .Select(group => new { DepartmentId = group.Key, Count = group.Count() })
            .ToDictionaryAsync(row => row.DepartmentId, row => row.Count, cancellationToken);

    public async Task<IReadOnlyDictionary<StudentStatus, int>> CountByStatusAsync(CancellationToken cancellationToken) =>
        await Students
            .GroupBy(student => student.Status)
            .Select(group => new { Status = group.Key, Count = group.Count() })
            .ToDictionaryAsync(row => row.Status, row => row.Count, cancellationToken);

    public void Add(Student student) => Students.Add(student);

    public void Remove(Student student) => Students.Remove(student);

    public Task SaveChangesAsync(CancellationToken cancellationToken) =>
        _dbContext.SaveChangesAsync(cancellationToken);
}
