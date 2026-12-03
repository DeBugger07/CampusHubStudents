## What & why

Team: T__ · Unit: ________

<!-- One or two lines: what this PR adds and why. -->

## How to test

1. Run the API and open http://localhost:5080/swagger
2. ...

## Review checklist

- [ ] Meets the unit's spec (fields + business rule)
- [ ] Clear names (PascalCase / camelCase / `_field` / `...Async`), small methods
- [ ] Entity protects its rules (private setters, `DomainException`)
- [ ] Validator for every request (400 with field errors)
- [ ] Respects layers: no EF Core in Application, no logic in the controller
- [ ] Async + `CancellationToken` all the way down
- [ ] No hard-coded secrets, no duplicated logic
- [ ] React: api file → hook → components; loading, empty and error states
- [ ] Tests added (`Method_Scenario_Expected`, Arrange-Act-Assert)
- [ ] `dotnet build` 0 warnings · `dotnet test` green · `npm run lint` clean
- [ ] Only files for this unit changed
