using CampusHub.Application.Common.Exceptions;
using CampusHub.Application.Students;
using CampusHub.Domain.Common;
using CampusHub.Domain.Departments;
using FluentValidation;

namespace CampusHub.Application.Departments;

/// <summary>
/// Use cases for departments. Orchestrates: validate → load → call domain → save → return DTO.
/// No HTTP and no SQL in here.
/// </summary>
internal sealed class DepartmentService : IDepartmentService
{
    private readonly IDepartmentRepository _departmentRepository;
    private readonly IStudentRepository _studentRepository;
    private readonly IValidator<SaveDepartmentRequest> _validator;

    public DepartmentService(
        IDepartmentRepository departmentRepository,
        IStudentRepository studentRepository,
        IValidator<SaveDepartmentRequest> validator)
    {
        _departmentRepository = departmentRepository;
        _studentRepository = studentRepository;
        _validator = validator;
    }

    public async Task<IReadOnlyList<DepartmentDto>> ListAsync(CancellationToken cancellationToken = default)
    {
        var departments = await _departmentRepository.ListAsync(cancellationToken);
        var headcounts = await _studentRepository.CountByDepartmentAsync(cancellationToken);

        return departments
            .OrderBy(department => department.Name)
            .Select(department => department.ToDto(headcounts.GetValueOrDefault(department.Id)))
            .ToList();
    }

    public async Task<DepartmentDto> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var department = await GetDepartmentOrThrowAsync(id, cancellationToken);
        return await ToDtoWithCountAsync(department, cancellationToken);
    }

    public async Task<DepartmentDto> CreateAsync(
        SaveDepartmentRequest request,
        CancellationToken cancellationToken = default)
    {
        await _validator.ValidateAndThrowAsync(request, cancellationToken);
        await EnsureCodeIsUniqueAsync(request.Code, excludeId: null, cancellationToken);

        var department = new Department(request.Name, request.Code, request.HeadOfDepartment);

        _departmentRepository.Add(department);
        await _departmentRepository.SaveChangesAsync(cancellationToken);

        return department.ToDto(studentCount: 0);
    }

    public async Task<DepartmentDto> UpdateAsync(
        Guid id,
        SaveDepartmentRequest request,
        CancellationToken cancellationToken = default)
    {
        await _validator.ValidateAndThrowAsync(request, cancellationToken);

        var department = await GetDepartmentOrThrowAsync(id, cancellationToken);
        await EnsureCodeIsUniqueAsync(request.Code, excludeId: id, cancellationToken);

        department.Update(request.Name, request.Code, request.HeadOfDepartment);
        await _departmentRepository.SaveChangesAsync(cancellationToken);

        return await ToDtoWithCountAsync(department, cancellationToken);
    }

    public async Task DeleteAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var department = await GetDepartmentOrThrowAsync(id, cancellationToken);

        if (await _studentRepository.AnyInDepartmentAsync(id, cancellationToken))
        {
            throw new DomainException(
                $"Cannot delete '{department.Name}' because it still has students. Move or remove them first.");
        }

        _departmentRepository.Remove(department);
        await _departmentRepository.SaveChangesAsync(cancellationToken);
    }

    private async Task<Department> GetDepartmentOrThrowAsync(Guid id, CancellationToken cancellationToken) =>
        await _departmentRepository.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException(nameof(Department), id);

    private async Task EnsureCodeIsUniqueAsync(string code, Guid? excludeId, CancellationToken cancellationToken)
    {
        if (await _departmentRepository.CodeExistsAsync(code, excludeId, cancellationToken))
        {
            throw new DomainException($"A department with code '{code.ToUpperInvariant()}' already exists.");
        }
    }

    private async Task<DepartmentDto> ToDtoWithCountAsync(Department department, CancellationToken cancellationToken)
    {
        var headcounts = await _studentRepository.CountByDepartmentAsync(cancellationToken);
        return department.ToDto(headcounts.GetValueOrDefault(department.Id));
    }
}
