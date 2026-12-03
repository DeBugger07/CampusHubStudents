using CampusHub.Application.Common.Exceptions;
using CampusHub.Application.Departments;
using CampusHub.Application.Students;
using CampusHub.Domain.Common;
using CampusHub.Domain.Departments;
using CampusHub.Domain.Students;
using FluentValidation;
using Moq;

namespace CampusHub.UnitTests.Application;

/// <summary>
/// Service tests: the repositories are replaced with Moq fakes, so no database is needed.
/// This only works because StudentService depends on interfaces (Dependency Inversion).
/// </summary>
public sealed class StudentServiceTests
{
    private readonly Mock<IStudentRepository> _studentRepository = new();
    private readonly Mock<IDepartmentRepository> _departmentRepository = new();
    private readonly Department _department = new("Master of Computer Applications", "MCA", "Dr. Test");
    private readonly StudentService _sut;

    public StudentServiceTests()
    {
        _departmentRepository
            .Setup(repository => repository.ExistsAsync(_department.Id, It.IsAny<CancellationToken>()))
            .ReturnsAsync(true);
        _departmentRepository
            .Setup(repository => repository.GetByIdAsync(_department.Id, It.IsAny<CancellationToken>()))
            .ReturnsAsync(_department);

        _sut = new StudentService(
            _studentRepository.Object,
            _departmentRepository.Object,
            new CreateStudentRequestValidator(),
            new UpdateStudentRequestValidator(),
            new StudentQueryValidator());
    }

    [Fact]
    public async Task CreateAsync_WithValidRequest_SavesAndReturnsDto()
    {
        // Arrange
        var request = ValidRequest();

        // Act
        var result = await _sut.CreateAsync(request);

        // Assert
        Assert.Equal("MCA24050", result.RollNumber);
        Assert.Equal("Master of Computer Applications", result.DepartmentName);
        _studentRepository.Verify(repository => repository.Add(It.IsAny<Student>()), Times.Once);
        _studentRepository.Verify(repository => repository.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task CreateAsync_WithInvalidEmail_ThrowsValidationException()
    {
        // Arrange
        var request = ValidRequest() with { Email = "not-an-email" };

        // Act & Assert
        await Assert.ThrowsAsync<ValidationException>(() => _sut.CreateAsync(request));
        _studentRepository.Verify(repository => repository.Add(It.IsAny<Student>()), Times.Never);
    }

    [Fact]
    public async Task CreateAsync_WithDuplicateEmail_ThrowsDomainException()
    {
        // Arrange
        _studentRepository
            .Setup(repository => repository.EmailExistsAsync(It.IsAny<string>(), null, It.IsAny<CancellationToken>()))
            .ReturnsAsync(true);

        // Act & Assert
        await Assert.ThrowsAsync<DomainException>(() => _sut.CreateAsync(ValidRequest()));
    }

    [Fact]
    public async Task PromoteAsync_WhenStudentDoesNotExist_ThrowsNotFoundException()
    {
        // Arrange
        _studentRepository
            .Setup(repository => repository.GetByIdAsync(It.IsAny<Guid>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((Student?)null);

        // Act & Assert
        await Assert.ThrowsAsync<NotFoundException>(() => _sut.PromoteAsync(Guid.NewGuid()));
    }

    private CreateStudentRequest ValidRequest() =>
        new("Riya", "Shah", "riya.shah@campushub.edu", "mca24050", _department.Id, 1);
}
