import {
  CheckCircle2,
  Code2,
  Hammer,
  Lightbulb,
  ListChecks,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { getCodeNames } from '../config/units';
import { Badge, PageHeader, UnitIcon } from './ui';

const DIFFICULTY_TONES = { Easy: 'success', Medium: 'warning', Hard: 'danger' };

const DEFINITION_OF_DONE = [
  'Entity protects its own rules (private setters, constructor, methods)',
  'FluentValidation validator for every request → 400 with field errors',
  'Business rule throws DomainException → 409',
  'Thin controller: no try/catch, no logic, returns DTOs only',
  'Async all the way with CancellationToken',
  'React: api file → hook → components (no fetch in components)',
  'Loading, empty and error states in the UI',
  'At least 2 unit tests named Method_Scenario_Expected',
  'dotnet build has 0 warnings · npm run lint is clean',
  'Pull request with the review checklist ticked',
];

const TEAM_ROLES = [
  { role: 'Domain & Application', work: 'Entity, rules, DTOs, validator, service, tests' },
  { role: 'Infrastructure & API', work: 'EF configuration, repository, controller, Swagger check' },
  { role: 'React', work: 'api file, hook, page, form, table' },
];

function buildFileTree({ slug }, { entity, folder }) {
  const camel = entity[0].toLowerCase() + entity.slice(1);
  return [
    'src/',
    '├─ CampusHub.Domain/',
    `│  └─ ${folder}/${entity}.cs`,
    '├─ CampusHub.Application/',
    `│  └─ ${folder}/`,
    `│     ├─ ${entity}Dtos.cs`,
    `│     ├─ ${entity}Validators.cs`,
    `│     ├─ I${entity}Repository.cs`,
    `│     ├─ I${entity}Service.cs`,
    `│     ├─ ${entity}Service.cs`,
    `│     └─ ${entity}Mappings.cs`,
    '├─ CampusHub.Infrastructure/',
    `│  ├─ Persistence/Configurations/${entity}Configuration.cs`,
    `│  └─ Repositories/${entity}Repository.cs`,
    '└─ CampusHub.Api/',
    `   └─ Controllers/${folder}Controller.cs   → /api/${slug}`,
    '',
    'tests/CampusHub.UnitTests/',
    `└─ Domain/${entity}Tests.cs`,
    '',
    `client/src/features/${slug}/`,
    '├─ index.jsx            ← the page (makes this unit go live)',
    `├─ ${camel}Api.js`,
    `├─ use${folder}.js`,
    `├─ ${entity}Form.jsx`,
    `└─ ${entity}Table.jsx`,
  ].join('\n');
}

/** Shown for a unit whose feature folder does not exist yet: it is the team's assignment sheet. */
export function UnitSpecPage({ unit }) {
  const codeNames = getCodeNames(unit);

  return (
    <>
      <PageHeader
        eyebrow={
          unit.team ? `Team ${String(unit.team).padStart(2, '0')} · ${unit.area}` : unit.area
        }
        title={unit.name}
        description={unit.summary}
        actions={
          <>
            {unit.difficulty && (
              <Badge tone={DIFFICULTY_TONES[unit.difficulty]}>{unit.difficulty}</Badge>
            )}
            <Badge tone="neutral">
              <Hammer size={12} /> Not built yet
            </Badge>
          </>
        }
      />

      <div className="spec-grid">
        <div className="stack">
          <section className="card">
            <div className="card__header">
              <h2 className="card__title">
                <UnitIcon name={unit.icon} size={16} /> Fields for <code>{codeNames.entity}</code>
              </h2>
            </div>
            <div className="card__body">
              <ul className="spec-list">
                {unit.fields?.map((field) => (
                  <li key={field}>
                    <CheckCircle2 size={16} color="var(--color-primary)" />
                    <span>{field}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="card">
            <div className="card__body stack">
              <div className="alert tone--warning">
                <ShieldCheck size={18} />
                <div>
                  <strong>Business rule</strong>
                  <p>{unit.rule}</p>
                </div>
              </div>
              <div className="alert tone--info">
                <Lightbulb size={18} />
                <div>
                  <strong>Stretch goal</strong>
                  <p>{unit.stretch}</p>
                </div>
              </div>
            </div>
          </section>

          <section className="card">
            <div className="card__header">
              <h2 className="card__title">
                <Code2 size={16} /> Files your team creates
              </h2>
              <span className="muted">Copy the shape of Departments / Students</span>
            </div>
            <div className="card__body">
              <pre className="file-tree">{buildFileTree(unit, codeNames)}</pre>
            </div>
          </section>
        </div>

        <div className="stack">
          <section className="card">
            <div className="card__header">
              <h2 className="card__title">
                <Users size={16} /> Team roles
              </h2>
            </div>
            <div className="card__body">
              <ul className="spec-list">
                {TEAM_ROLES.map(({ role, work }) => (
                  <li key={role}>
                    <Badge tone="primary">{role}</Badge>
                    <span className="muted">{work}</span>
                  </li>
                ))}
              </ul>
              <p className="field__hint" style={{ marginTop: 12 }}>
                Team of 2? The first person takes both backend roles.
              </p>
            </div>
          </section>

          <section className="card">
            <div className="card__header">
              <h2 className="card__title">
                <ListChecks size={16} /> Definition of done
              </h2>
            </div>
            <div className="card__body">
              <ul className="spec-list">
                {DEFINITION_OF_DONE.map((item) => (
                  <li key={item}>
                    <CheckCircle2 size={16} color="var(--color-success)" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
