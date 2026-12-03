using CampusHub.Domain.Departments;
using FluentValidation;

namespace CampusHub.Application.Departments;

/// <summary>
/// Input validation: shape and format of the request. Returns 400 with field-level messages.
/// Business rules (like "code must be unique") live in the service/domain and return 409.
/// </summary>
internal sealed class SaveDepartmentRequestValidator : AbstractValidator<SaveDepartmentRequest>
{
    public SaveDepartmentRequestValidator()
    {
        RuleFor(request => request.Name)
            .NotEmpty()
            .MaximumLength(Department.NameMaxLength);

        RuleFor(request => request.Code)
            .NotEmpty()
            .MaximumLength(Department.CodeMaxLength)
            .Matches("^[A-Za-z]+$").WithMessage("Code can contain letters only (e.g. MCA).");

        RuleFor(request => request.HeadOfDepartment)
            .NotEmpty()
            .MaximumLength(100);
    }
}
