using CampusHub.Domain.Students;
using FluentValidation;

namespace CampusHub.Application.Students;

internal sealed class CreateStudentRequestValidator : AbstractValidator<CreateStudentRequest>
{
    public CreateStudentRequestValidator()
    {
        RuleFor(request => request.FirstName).NotEmpty().MaximumLength(50);
        RuleFor(request => request.LastName).NotEmpty().MaximumLength(50);
        RuleFor(request => request.Email).NotEmpty().EmailAddress().MaximumLength(150);
        RuleFor(request => request.DepartmentId).NotEmpty().WithMessage("Please choose a department.");
        RuleFor(request => request.Semester).InclusiveBetween(Student.MinSemester, Student.MaxSemester);

        RuleFor(request => request.RollNumber)
            .NotEmpty()
            .Matches(@"^[A-Za-z]{2,5}\d{4,6}$")
            .WithMessage("Roll number must look like MCA24001 (letters then digits).");
    }
}

internal sealed class UpdateStudentRequestValidator : AbstractValidator<UpdateStudentRequest>
{
    public UpdateStudentRequestValidator()
    {
        RuleFor(request => request.FirstName).NotEmpty().MaximumLength(50);
        RuleFor(request => request.LastName).NotEmpty().MaximumLength(50);
        RuleFor(request => request.Email).NotEmpty().EmailAddress().MaximumLength(150);
        RuleFor(request => request.DepartmentId).NotEmpty().WithMessage("Please choose a department.");
        RuleFor(request => request.Semester).InclusiveBetween(Student.MinSemester, Student.MaxSemester);
    }
}

internal sealed class StudentQueryValidator : AbstractValidator<StudentQuery>
{
    public StudentQueryValidator()
    {
        RuleFor(query => query.Page).GreaterThanOrEqualTo(1);
        RuleFor(query => query.PageSize).InclusiveBetween(1, StudentQuery.MaxPageSize);
        RuleFor(query => query.Search).MaximumLength(100);
    }
}
