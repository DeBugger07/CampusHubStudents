import { Link } from 'react-router-dom';
import { Building2, GraduationCap, UserCheck, UserX } from 'lucide-react';
import { isUnitLive } from '../../app/featureRegistry';
import { STUDENT_UNITS } from '../../config/units';
import {
  Badge,
  ErrorState,
  LoadingBlock,
  PageHeader,
  StatCard,
  UnitIcon,
} from '../../components/ui';
import { StudentStatusBadge } from '../students/StudentStatusBadge';
import { useDashboardSummary } from './useDashboardSummary';

function HeadcountChart({ headcounts }) {
  const maxCount = Math.max(1, ...headcounts.map((headcount) => headcount.studentCount));

  return (
    <div className="bar-list">
      {headcounts.map((headcount) => (
        <div key={headcount.departmentId} className="bar-list__row">
          <div className="bar-list__label">
            <span>
              <strong>{headcount.departmentCode}</strong>{' '}
              <span className="muted">{headcount.departmentName}</span>
            </span>
            <strong>{headcount.studentCount}</strong>
          </div>
          <div className="bar-list__track">
            <div
              className="bar-list__fill"
              style={{ width: `${(headcount.studentCount / maxCount) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function UnitBoard() {
  return (
    <div className="unit-board">
      {STUDENT_UNITS.map((unit) => {
        const isLive = isUnitLive(unit.slug);
        return (
          <Link key={unit.slug} to={`/${unit.slug}`} className="unit-tile">
            <span className={`stat-card__icon tone--${isLive ? 'success' : 'neutral'}`}>
              <UnitIcon name={unit.icon} size={18} />
            </span>
            <span style={{ flex: 1, minWidth: 0 }}>
              <p className="unit-tile__name">{unit.name}</p>
              <p className="unit-tile__team">
                Team {String(unit.team).padStart(2, '0')} · {unit.difficulty}
              </p>
            </span>
            <span className={`status-dot ${isLive ? 'status-dot--live' : ''}`} />
          </Link>
        );
      })}
    </div>
  );
}

export default function DashboardPage() {
  const { summary, isLoading, error, reload } = useDashboardSummary();

  return (
    <>
      <PageHeader
        eyebrow="Overview"
        title="Welcome to CampusHub"
        description="A Clean Architecture demo: ASP.NET Core API + React, built unit by unit by the class."
      />

      {isLoading && <LoadingBlock />}
      {!isLoading && error && (
        <section className="card">
          <ErrorState error={error} onRetry={reload} />
        </section>
      )}

      {summary && (
        <>
          <div className="grid grid--stats">
            <StatCard icon={GraduationCap} label="Total students" value={summary.totalStudents} />
            <StatCard
              icon={UserCheck}
              label="Active students"
              value={summary.activeStudents}
              tone="success"
            />
            <StatCard
              icon={UserX}
              label="Suspended"
              value={summary.suspendedStudents}
              tone="warning"
            />
            <StatCard
              icon={Building2}
              label="Departments"
              value={summary.totalDepartments}
              tone="info"
            />
          </div>

          <div className="grid grid--two" style={{ marginBottom: 20 }}>
            <section className="card">
              <div className="card__header">
                <h2 className="card__title">Recently admitted</h2>
                <Link to="/students" className="muted">
                  View all →
                </Link>
              </div>
              <div className="table-wrapper">
                <table className="table">
                  <tbody>
                    {summary.recentStudents.map((student) => (
                      <tr key={student.id}>
                        <td>
                          <p className="person__name">{student.fullName}</p>
                          <p className="person__sub">{student.departmentName}</p>
                        </td>
                        <td className="mono">{student.rollNumber}</td>
                        <td>Sem {student.semester}</td>
                        <td>
                          <StudentStatusBadge status={student.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="card">
              <div className="card__header">
                <h2 className="card__title">Students per department</h2>
              </div>
              <div className="card__body">
                <HeadcountChart headcounts={summary.headcounts} />
              </div>
            </section>
          </div>
        </>
      )}

      <section className="card">
        <div className="card__header">
          <h2 className="card__title">Class build board</h2>
          <Badge tone="primary">
            {STUDENT_UNITS.filter((unit) => isUnitLive(unit.slug)).length} / {STUDENT_UNITS.length}{' '}
            live
          </Badge>
        </div>
        <div className="card__body">
          <UnitBoard />
        </div>
      </section>
    </>
  );
}
