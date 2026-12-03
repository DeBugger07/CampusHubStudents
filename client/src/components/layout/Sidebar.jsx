import { NavLink } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';
import { AREAS, STUDENT_UNITS, UNITS } from '../../config/units';
import { isUnitLive } from '../../app/featureRegistry';
import { UnitIcon } from '../ui';

function formatTeam(team) {
  return `T${String(team).padStart(2, '0')}`;
}

export function Sidebar() {
  const liveCount = STUDENT_UNITS.filter((unit) => isUnitLive(unit.slug)).length;
  const progressPercent = Math.round((liveCount / STUDENT_UNITS.length) * 100);

  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <div className="sidebar__logo">
          <GraduationCap size={20} />
        </div>
        <div>
          <p className="sidebar__title">CampusHub</p>
          <p className="sidebar__subtitle">College management</p>
        </div>
      </div>

      <div className="sidebar__progress">
        <div className="sidebar__progress-label">
          <span>Class progress</span>
          <strong>
            {liveCount}/{STUDENT_UNITS.length} units
          </strong>
        </div>
        <div className="progress-bar">
          <div className="progress-bar__fill" style={{ width: `${progressPercent}%` }} />
        </div>
      </div>

      {AREAS.map((area) => (
        <nav key={area} className="sidebar__section" aria-label={area}>
          <p className="sidebar__section-title">{area}</p>
          {UNITS.filter((unit) => unit.area === area).map((unit) => {
            const isLive = isUnitLive(unit.slug);
            return (
              <NavLink
                key={unit.slug}
                to={unit.slug === 'dashboard' ? '/' : `/${unit.slug}`}
                end
                className={({ isActive }) => `nav-link ${isActive ? 'nav-link--active' : ''}`}
              >
                <UnitIcon name={unit.icon} size={17} />
                <span className="nav-link__label">{unit.name}</span>
                {unit.team && <span className="nav-link__meta">{formatTeam(unit.team)}</span>}
                <span
                  className={`status-dot ${isLive ? 'status-dot--live' : ''}`}
                  title={isLive ? 'Live' : 'Not built yet'}
                />
              </NavLink>
            );
          })}
        </nav>
      ))}
    </aside>
  );
}
