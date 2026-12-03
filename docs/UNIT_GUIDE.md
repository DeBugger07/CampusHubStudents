# Build your unit: step by step

Worked example: **Team 04 · Classrooms**. Replace `Classroom` / `classrooms` with your own unit's names.
Your exact fields and business rule are on your unit's page in the app (click it in the sidebar).

> Golden rule: **copy the shape of `Departments` (easy) or `Students` (rules, filters, paging).**
> Never edit another team's files. You only ADD files; nothing else needs to change.

---

## 0. Branch first

```bash
git checkout -b feature/T04-classrooms
```

## 1. Domain: the entity protects its own rules

`src/CampusHub.Domain/Classrooms/Classroom.cs`

```csharp
using CampusHub.Domain.Common;

namespace CampusHub.Domain.Classrooms;

public sealed class Classroom : BaseEntity
{
    public const int MinCapacity = 10;
    public const int MaxCapacity = 300;
    public const int MaxLabCapacity = 60;

    private Classroom()
    {
    }

    public Classroom(string roomNumber, string block, int capacity, ClassroomType type, bool hasProjector)
    {
        RoomNumber = Guard.AgainstNullOrWhiteSpace(roomNumber, nameof(RoomNumber)).ToUpperInvariant();
        SetDetails(block, capacity, type, hasProjector);
    }

    public string RoomNumber { get; private set; } = string.Empty;
    public string Block { get; private set; } = string.Empty;
    public int Capacity { get; private set; }
    public ClassroomType Type { get; private set; }
    public bool HasProjector { get; private set; }

    public void Update(string block, int capacity, ClassroomType type, bool hasProjector)
    {
        SetDetails(block, capacity, type, hasProjector);
        MarkUpdated();
    }

    private void SetDetails(string block, int capacity, ClassroomType type, bool hasProjector)
    {
        Guard.AgainstOutOfRange(capacity, MinCapacity, MaxCapacity, nameof(Capacity));

        // Business rule → DomainException → 409 Conflict
        if (type == ClassroomType.Lab && capacity > MaxLabCapacity)
        {
            throw new DomainException($"A lab cannot hold more than {MaxLabCapacity} students.");
        }

        Block = Guard.AgainstNullOrWhiteSpace(block, nameof(Block));
        Capacity = capacity;
        Type = type;
        HasProjector = hasProjector;
    }
}

public enum ClassroomType
{
    Lecture = 1,
    Lab = 2,
    Seminar = 3,
}
```

Checklist: private setters · private parameterless constructor (for EF) · rules inside methods · no EF/HTTP code.

## 2. Application: DTOs, validator, repository contract, service

Folder `src/CampusHub.Application/Classrooms/`:

| File | Copy from |
| --- | --- |
| `ClassroomDtos.cs` – `ClassroomDto`, `SaveClassroomRequest` records | `Departments/DepartmentDtos.cs` |
| `SaveClassroomRequestValidator.cs` – `internal sealed`, FluentValidation | `Departments/SaveDepartmentRequestValidator.cs` |
| `IClassroomRepository.cs` – `public interface` | `Departments/IDepartmentRepository.cs` |
| `IClassroomService.cs` – `public interface` | `Departments/IDepartmentService.cs` |
| `ClassroomService.cs` – `internal sealed` | `Departments/DepartmentService.cs` |
| `ClassroomMappings.cs` – `ToDto()` extension | `Departments/DepartmentMappings.cs` |

The service always does: **validate → load (or 404) → call the entity → save → return DTO.**

```csharp
public async Task<ClassroomDto> CreateAsync(SaveClassroomRequest request, CancellationToken cancellationToken = default)
{
    await _validator.ValidateAndThrowAsync(request, cancellationToken);   // 400

    if (await _classroomRepository.RoomNumberExistsAsync(request.RoomNumber, cancellationToken))
    {
        throw new DomainException($"Room '{request.RoomNumber}' already exists.");   // 409
    }

    var classroom = new Classroom(request.RoomNumber, request.Block, request.Capacity, request.Type, request.HasProjector);

    _classroomRepository.Add(classroom);
    await _classroomRepository.SaveChangesAsync(cancellationToken);

    return classroom.ToDto();
}
```

**Naming matters:** `ClassroomService : IClassroomService` and `ClassroomRepository : IClassroomRepository`
are registered automatically by name. Get the names wrong and you will see
"Unable to resolve service for type IClassroomService".

## 3. Infrastructure: EF configuration and repository

- `src/CampusHub.Infrastructure/Persistence/Configurations/ClassroomConfiguration.cs` (copy `DepartmentConfiguration.cs`)
- `src/CampusHub.Infrastructure/Repositories/ClassroomRepository.cs` (copy `DepartmentRepository.cs`, use `_dbContext.Set<Classroom>()`)

You do **not** edit `CampusHubDbContext`: configurations are discovered automatically.

## 4. API: a thin controller

`src/CampusHub.Api/Controllers/ClassroomsController.cs` (copy `DepartmentsController.cs`).

- Route: `[Route("api/classrooms")]`, which must match your unit's slug.
- No try/catch. No `if` logic. Just call the service.
- Business actions are their own endpoints: `[HttpPost("{id:guid}/publish")]`.

Run the API and test it in Swagger: <http://localhost:5080/swagger>. Try to get a **400**, a **404** and a **409**.

## 5. Tests: at least two

`tests/CampusHub.UnitTests/Domain/ClassroomTests.cs`

```csharp
[Fact]
public void Constructor_LabAboveMaxCapacity_ThrowsDomainException()
{
    // Arrange
    var act = () => new Classroom("B-204", "B", capacity: 80, ClassroomType.Lab, hasProjector: true);

    // Act & Assert
    Assert.Throws<DomainException>(act);
}
```

Run `dotnet test`.

## 6. React: api → hook → components

Folder `client/src/features/classrooms/` (the folder name **is** the slug):

| File | Job | Copy from |
| --- | --- | --- |
| `classroomApi.js` | The only file that talks to `/api/classrooms` | `departments/departmentApi.js` |
| `useClassrooms.js` | State: list, loading, error, actions | `departments/useDepartments.js` |
| `ClassroomForm.jsx` | Create/edit modal, shows 400 field errors | `departments/DepartmentForm.jsx` |
| `index.jsx` | The page (default export) | `departments/index.jsx` |

The moment `index.jsx` exists, your unit turns **green** in the sidebar and on the dashboard.
Reuse the shared components in `src/components/ui` (Button, Modal, TextField, SelectField, Badge, ...).
Components never call `fetch`.

## 7. Before you open a pull request

```bash
dotnet build          # 0 warnings
dotnet test           # all green
cd client
npm run lint          # clean
npm run format        # Prettier
```

Commit with Conventional Commits:

```bash
git add .
git commit -m "feat(classrooms): add classroom unit with lab capacity rule"
git push -u origin feature/T04-classrooms
```

Open a PR and fill in the checklist. Another team reviews it.
