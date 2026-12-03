# Contributing to CampusHub

Each team builds **one unit**. Never commit directly to `main`.

## Branch naming

`feature/T<team-number>-<unit-slug>` — matches `docs/UNIT_GUIDE.md`.

| Team | Branch | Team | Branch |
| --- | --- | --- | --- |
| T03 | `feature/T03-courses` | T13 | `feature/T13-library-books` |
| T04 | `feature/T04-classrooms` | T14 | `feature/T14-book-issues` |
| T05 | `feature/T05-subjects` | T15 | `feature/T15-hostel-rooms` |
| T06 | `feature/T06-faculty` | T16 | `feature/T16-hostel-allocations` |
| T07 | `feature/T07-timetable` | T17 | `feature/T17-transport-routes` |
| T08 | `feature/T08-attendance` | T18 | `feature/T18-events` |
| T09 | `feature/T09-exams` | T19 | `feature/T19-event-registrations` |
| T10 | `feature/T10-results` | T20 | `feature/T20-placement-companies` |
| T11 | `feature/T11-fee-structures` | T21 | `feature/T21-placement-drives` |
| T12 | `feature/T12-fee-payments` | T22 | `feature/T22-notices` |

> Check your team number and unit against `client/src/config/units.js` and your handout; the instructor's assignment wins over this table.

## Workflow

```bash
git checkout main && git pull
git checkout -b feature/T04-classrooms
# ... build your unit (add files only; see docs/UNIT_GUIDE.md) ...
git add .
git commit -m "feat(classrooms): add classroom unit with lab capacity rule"
git push -u origin feature/T04-classrooms
```

Then open a Pull Request into `main` using the PR template.

## Commit messages

`type(scope): summary` — types: `feat`, `fix`, `test`, `refactor`, `docs`, `chore`.

## Rules

- Only touch files for your own unit. Do not edit shared files, other teams' folders, or `.editorconfig`.
- Before pushing: `dotnet build` (0 warnings), `dotnet test` (green), `npm run lint` (clean).
- Rebase on `main` before opening the PR: `git pull --rebase origin main`.
- Never commit secrets, `bin/`, `obj/` or `node_modules/`.

## For the instructor (after pushing to a remote)

Protect `main`: require a PR, require at least 1 review, block force-pushes.
