# CampusHub · Coding Standards practical demo

A college management system built with **Clean Architecture**: ASP.NET Core Web API + React (Vite).
Two units, **Departments** and **Students**, are complete reference implementations.
The other **20 units** are built by student teams during the lecture.

## Run it

Requirements: .NET 9 SDK (Visual Studio 2022 17.12+), Node.js 20.19+ (or 22.12+).

```bash
# 1. API  → http://localhost:5080/swagger
cd src/CampusHub.Api
dotnet run

# 2. Tests
dotnet test

# 3. React → http://localhost:5173
cd client
npm install
npm run dev
```

The API uses an **in-memory database** seeded with 5 departments and 18 students, so there is nothing to install.
Restarting the API resets the data.

> Have Visual Studio 2026 / .NET 10? In `Directory.Build.props` set `net10.0`, and in `Directory.Packages.props`
> set the `Microsoft.*` packages to `10.0.x`. That's two files, because versions live in one place.

## Structure

```
CampusHub.sln
├─ src/
│  ├─ CampusHub.Domain/          Entities + business rules. No dependencies.
│  ├─ CampusHub.Application/     Use cases (services), DTOs, validators, repository interfaces.
│  ├─ CampusHub.Infrastructure/  EF Core: DbContext, configurations, repositories, seed data.
│  └─ CampusHub.Api/             Thin controllers, exception middleware, Program.cs.
├─ tests/CampusHub.UnitTests/    xUnit + Moq: domain tests and service tests.
├─ client/                       React + Vite, feature folders.
│  └─ src/features/<unit>/       api file → hook → components
├─ docs/UNIT_GUIDE.md            Step-by-step guide for student teams.
├─ .editorconfig                 Naming + formatting rules, enforced on build.
├─ Directory.Build.props         Shared C# settings (one target framework).
└─ Directory.Packages.props      Central NuGet versions.
```

Dependencies always point inward: `Api → Application → Domain`, and `Infrastructure → Application`.

## How errors become HTTP responses

| Thrown | Where | Response |
| --- | --- | --- |
| `FluentValidation.ValidationException` | Validator in Application | **400** with field errors |
| `NotFoundException` | Service in Application | **404** |
| `DomainException` | Entity or service | **409** |
| anything else | anywhere | **500**, logged, no details leaked |

All handled in one place: `src/CampusHub.Api/Middleware/ExceptionHandlingMiddleware.cs`.
Try them with `src/CampusHub.Api/CampusHub.Api.http`.

## Things to try in the demo

- **Students → Promote** a semester-8 student → 409 "already in the final semester".
- **Students → Graduate** a semester-2 student → 409.
- **Departments → Delete** MCA → 409 "still has students".
- **Admit student** with an empty form → 400, with messages under each field.

## Adding a unit (student teams)

Read **[docs/UNIT_GUIDE.md](docs/UNIT_GUIDE.md)** and **[CONTRIBUTING.md](CONTRIBUTING.md)** (branch naming and workflow). In short: you only **add** files.

- Services and repositories register themselves by name (`XyzService : IXyzService`).
- EF configurations are discovered automatically; nobody edits the `DbContext`.
- A React page at `client/src/features/<slug>/index.jsx` appears in the menu automatically.

So 20 teams can work in parallel without merge conflicts.
