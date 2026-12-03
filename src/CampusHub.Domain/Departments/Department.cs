using CampusHub.Domain.Common;

namespace CampusHub.Domain.Departments;

/// <summary>
/// An academic department, e.g. "Master of Computer Applications" (MCA).
/// This is the SIMPLE reference unit: copy its shape for your own unit.
/// </summary>
public sealed class Department : BaseEntity
{
    public const int CodeMaxLength = 10;
    public const int NameMaxLength = 100;

    // EF Core needs a parameterless constructor; private keeps it out of our code.
    private Department()
    {
    }

    public Department(string name, string code, string headOfDepartment)
    {
        SetDetails(name, code, headOfDepartment);
    }

    public string Name { get; private set; } = string.Empty;

    /// <summary>Short unique code, always stored in upper case (e.g. "MCA").</summary>
    public string Code { get; private set; } = string.Empty;

    public string HeadOfDepartment { get; private set; } = string.Empty;

    public void Update(string name, string code, string headOfDepartment)
    {
        SetDetails(name, code, headOfDepartment);
        MarkUpdated();
    }

    private void SetDetails(string name, string code, string headOfDepartment)
    {
        Name = Guard.AgainstNullOrWhiteSpace(name, nameof(Name));
        Code = Guard.AgainstNullOrWhiteSpace(code, nameof(Code)).ToUpperInvariant();
        HeadOfDepartment = Guard.AgainstNullOrWhiteSpace(headOfDepartment, nameof(HeadOfDepartment));
    }
}
