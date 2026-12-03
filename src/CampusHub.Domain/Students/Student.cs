using CampusHub.Domain.Common;

namespace CampusHub.Domain.Students;

/// <summary>
/// A student enrolled in a department.
/// This is the RICHER reference unit: it shows business rules living inside the entity.
/// </summary>
public sealed class Student : BaseEntity
{
    public const int MinSemester = 1;
    public const int MaxSemester = 8;

    private Student()
    {
    }

    public Student(
        string firstName,
        string lastName,
        string email,
        string rollNumber,
        Guid departmentId,
        int semester)
    {
        SetDetails(firstName, lastName, email, departmentId, semester);
        RollNumber = Guard.AgainstNullOrWhiteSpace(rollNumber, nameof(RollNumber)).ToUpperInvariant();
        Status = StudentStatus.Active;
    }

    public string FirstName { get; private set; } = string.Empty;

    public string LastName { get; private set; } = string.Empty;

    public string FullName => $"{FirstName} {LastName}";

    /// <summary>Always stored trimmed and lower case so uniqueness checks are reliable.</summary>
    public string Email { get; private set; } = string.Empty;

    /// <summary>Set once at admission and never changed.</summary>
    public string RollNumber { get; private set; } = string.Empty;

    public Guid DepartmentId { get; private set; }

    public int Semester { get; private set; }

    public StudentStatus Status { get; private set; }

    public void Update(string firstName, string lastName, string email, Guid departmentId, int semester)
    {
        EnsureNotGraduated("update");
        SetDetails(firstName, lastName, email, departmentId, semester);
        MarkUpdated();
    }

    /// <summary>
    /// Moves an active student to the next semester.
    /// Business rules: only active students can be promoted, and not beyond the final semester.
    /// </summary>
    public void PromoteToNextSemester()
    {
        if (Status != StudentStatus.Active)
        {
            throw new DomainException($"Only active students can be promoted. Current status: {Status}.");
        }

        if (Semester >= MaxSemester)
        {
            throw new DomainException("Student is already in the final semester. Mark them as graduated instead.");
        }

        Semester++;
        MarkUpdated();
    }

    public void Suspend()
    {
        EnsureNotGraduated("suspend");
        Status = StudentStatus.Suspended;
        MarkUpdated();
    }

    public void Reactivate()
    {
        EnsureNotGraduated("reactivate");
        Status = StudentStatus.Active;
        MarkUpdated();
    }

    public void Graduate()
    {
        if (Status != StudentStatus.Active)
        {
            throw new DomainException($"Only active students can graduate. Current status: {Status}.");
        }

        if (Semester < MaxSemester)
        {
            // Why: the university only issues a degree after the final semester is completed.
            throw new DomainException($"Only students in semester {MaxSemester} can graduate.");
        }

        Status = StudentStatus.Graduated;
        MarkUpdated();
    }

    private void EnsureNotGraduated(string action)
    {
        if (Status == StudentStatus.Graduated)
        {
            throw new DomainException($"Cannot {action} a graduated student.");
        }
    }

    private void SetDetails(string firstName, string lastName, string email, Guid departmentId, int semester)
    {
        if (departmentId == Guid.Empty)
        {
            throw new DomainException("Department is required.");
        }

        FirstName = Guard.AgainstNullOrWhiteSpace(firstName, nameof(FirstName));
        LastName = Guard.AgainstNullOrWhiteSpace(lastName, nameof(LastName));
        Email = Guard.AgainstNullOrWhiteSpace(email, nameof(Email)).ToLowerInvariant();
        DepartmentId = departmentId;
        Semester = Guard.AgainstOutOfRange(semester, MinSemester, MaxSemester, nameof(Semester));
    }
}
