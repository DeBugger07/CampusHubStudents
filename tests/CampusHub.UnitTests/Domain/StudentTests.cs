using CampusHub.Domain.Common;
using CampusHub.Domain.Students;

namespace CampusHub.UnitTests.Domain;

/// <summary>
/// Domain tests: no database, no mocks, just C#. The easiest tests you will ever write.
/// </summary>
public sealed class StudentTests
{
    private static readonly Guid _departmentId = Guid.NewGuid();

    [Fact]
    public void Constructor_WithMixedCaseEmail_StoresLowerCaseEmail()
    {
        // Arrange & Act
        var student = CreateStudent(email: "  Aarav.Sharma@CampusHub.EDU ");

        // Assert
        Assert.Equal("aarav.sharma@campushub.edu", student.Email);
    }

    [Fact]
    public void PromoteToNextSemester_WhenActive_IncrementsSemester()
    {
        // Arrange
        var student = CreateStudent(semester: 3);

        // Act
        student.PromoteToNextSemester();

        // Assert
        Assert.Equal(4, student.Semester);
    }

    [Fact]
    public void PromoteToNextSemester_WhenInFinalSemester_ThrowsDomainException()
    {
        // Arrange
        var student = CreateStudent(semester: Student.MaxSemester);

        // Act
        var act = () => student.PromoteToNextSemester();

        // Assert
        var exception = Assert.Throws<DomainException>(act);
        Assert.Contains("final semester", exception.Message);
    }

    [Fact]
    public void PromoteToNextSemester_WhenSuspended_ThrowsDomainException()
    {
        // Arrange
        var student = CreateStudent(semester: 2);
        student.Suspend();

        // Act & Assert
        Assert.Throws<DomainException>(() => student.PromoteToNextSemester());
    }

    [Fact]
    public void Graduate_BeforeFinalSemester_ThrowsDomainException()
    {
        var student = CreateStudent(semester: 5);

        Assert.Throws<DomainException>(() => student.Graduate());
    }

    [Fact]
    public void Update_WhenGraduated_ThrowsDomainException()
    {
        // Arrange
        var student = CreateStudent(semester: Student.MaxSemester);
        student.Graduate();

        // Act
        var act = () => student.Update("New", "Name", "new@campushub.edu", _departmentId, Student.MaxSemester);

        // Assert
        Assert.Throws<DomainException>(act);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(9)]
    public void Constructor_WithSemesterOutOfRange_ThrowsDomainException(int semester)
    {
        Assert.Throws<DomainException>(() => CreateStudent(semester: semester));
    }

    private static Student CreateStudent(int semester = 1, string email = "test.student@campushub.edu") =>
        new("Test", "Student", email, "MCA24999", _departmentId, semester);
}
