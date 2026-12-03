using CampusHub.Application.Common.Exceptions;
using CampusHub.Application.Common.Models;
using CampusHub.Application.Departments;
using CampusHub.Domain.Common;
using CampusHub.Domain.Students;
using FluentValidation;

namespace CampusHub.Application.Students;

internal sealed class StudentService : IStudentService
{
    private const string UnknownDepartment = "Unknown";

    private readonly IStudentRepository _studentRepository;
    private readonly IDepartmentRepository _departmentRepository;
    private readonly IValidator<CreateStudentRequest> _createValidator;
    private readonly IValidator<UpdateStudentRequest> _updateValidator;
    private readonly IValidator<StudentQuery> _queryValidator;

    public StudentService(
        IStudentRepository studentRepository,
        IDepartmentRepository departmentRepository,
        IValidator<CreateStudentRequest> createValidator,
        IValidator<UpdateStudentRequest> updateValidator,
        IValidator<StudentQuery> queryValidator)
    {
        _studentRepository = studentRepository;
        _departmentRepository = departmentRepository;
        _createValidator = createValidator;
        _updateValidator = updateValidator;
        _queryValidator = queryValidator;
    }

    public async Task<PagedResult<StudentDto>> SearchAsync(
        StudentQuery query,
        CancellationToken cancellationToken = default)
    {
        await _queryValidator.ValidateAndThrowAsync(query, cancellationToken);

        var page = await _studentRepository.SearchAsync(query, cancellationToken);
        var departmentNames = await GetDepartmentNamesAsync(cancellationToken);

        return page.Map(student => student.ToDto(
            departmentNames.GetValueOrDefault(student.DepartmentId, UnknownDepartment)));
    }

    public async Task<StudentDto> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var student = await GetStudentOrThrowAsync(id, cancellationToken);
        return await ToDtoAsync(student, cancellationToken);
    }

    public async Task<StudentDto> CreateAsync(
        CreateStudentRequest request,
        CancellationToken cancellationToken = default)
    {
        await _createValidator.ValidateAndThrowAsync(request, cancellationToken);
        await EnsureDepartmentExistsAsync(request.DepartmentId, cancellationToken);
        await EnsureEmailIsUniqueAsync(request.Email, excludeId: null, cancellationToken);

        if (await _studentRepository.RollNumberExistsAsync(request.RollNumber, cancellationToken))
        {
            throw new DomainException($"Roll number '{request.RollNumber.ToUpperInvariant()}' is already taken.");
        }

        var student = new Student(
            request.FirstName,
            request.LastName,
            request.Email,
            request.RollNumber,
            request.DepartmentId,
            request.Semester);

        _studentRepository.Add(student);
        await _studentRepository.SaveChangesAsync(cancellationToken);

        return await ToDtoAsync(student, cancellationToken);
    }

    public async Task<StudentDto> UpdateAsync(
        Guid id,
        UpdateStudentRequest request,
        CancellationToken cancellationToken = default)
    {
        await _updateValidator.ValidateAndThrowAsync(request, cancellationToken);

        var student = await GetStudentOrThrowAsync(id, cancellationToken);
        await EnsureDepartmentExistsAsync(request.DepartmentId, cancellationToken);
        await EnsureEmailIsUniqueAsync(request.Email, excludeId: id, cancellationToken);

        student.Update(request.FirstName, request.LastName, request.Email, request.DepartmentId, request.Semester);
        await _studentRepository.SaveChangesAsync(cancellationToken);

        return await ToDtoAsync(student, cancellationToken);
    }

    public async Task DeleteAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var student = await GetStudentOrThrowAsync(id, cancellationToken);

        _studentRepository.Remove(student);
        await _studentRepository.SaveChangesAsync(cancellationToken);
    }

    public Task<StudentDto> PromoteAsync(Guid id, CancellationToken cancellationToken = default) =>
        ApplyAsync(id, student => student.PromoteToNextSemester(), cancellationToken);

    public Task<StudentDto> SuspendAsync(Guid id, CancellationToken cancellationToken = default) =>
        ApplyAsync(id, student => student.Suspend(), cancellationToken);

    public Task<StudentDto> ReactivateAsync(Guid id, CancellationToken cancellationToken = default) =>
        ApplyAsync(id, student => student.Reactivate(), cancellationToken);

    public Task<StudentDto> GraduateAsync(Guid id, CancellationToken cancellationToken = default) =>
        ApplyAsync(id, student => student.Graduate(), cancellationToken);

    /// <summary>
    /// Shared flow for the status actions: load, run the domain method, save, return (DRY).
    /// </summary>
    private async Task<StudentDto> ApplyAsync(
        Guid id,
        Action<Student> domainAction,
        CancellationToken cancellationToken)
    {
        var student = await GetStudentOrThrowAsync(id, cancellationToken);

        domainAction(student);
        await _studentRepository.SaveChangesAsync(cancellationToken);

        return await ToDtoAsync(student, cancellationToken);
    }

    private async Task<Student> GetStudentOrThrowAsync(Guid id, CancellationToken cancellationToken) =>
        await _studentRepository.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException(nameof(Student), id);

    private async Task EnsureDepartmentExistsAsync(Guid departmentId, CancellationToken cancellationToken)
    {
        if (!await _departmentRepository.ExistsAsync(departmentId, cancellationToken))
        {
            throw new NotFoundException("Department", departmentId);
        }
    }

    private async Task EnsureEmailIsUniqueAsync(string email, Guid? excludeId, CancellationToken cancellationToken)
    {
        if (await _studentRepository.EmailExistsAsync(email, excludeId, cancellationToken))
        {
            throw new DomainException($"Another student already uses the email '{email.Trim().ToLowerInvariant()}'.");
        }
    }

    private async Task<Dictionary<Guid, string>> GetDepartmentNamesAsync(CancellationToken cancellationToken)
    {
        var departments = await _departmentRepository.ListAsync(cancellationToken);
        return departments.ToDictionary(department => department.Id, department => department.Name);
    }

    private async Task<StudentDto> ToDtoAsync(Student student, CancellationToken cancellationToken)
    {
        var department = await _departmentRepository.GetByIdAsync(student.DepartmentId, cancellationToken);
        return student.ToDto(department?.Name ?? UnknownDepartment);
    }
}
