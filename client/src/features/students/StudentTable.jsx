import { ArrowUpCircle, Ban, GraduationCap, Pencil, RotateCcw, Trash2 } from 'lucide-react';
import { Button } from '../../components/ui';
import { StudentStatusBadge } from './StudentStatusBadge';

const AVATAR_TONES = ['primary', 'success', 'warning', 'info', 'danger'];

function getInitials(student) {
  return `${student.firstName[0]}${student.lastName[0]}`.toUpperCase();
}

function getAvatarTone(student) {
  // Same student always gets the same colour.
  const charSum = [...student.rollNumber].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return AVATAR_TONES[charSum % AVATAR_TONES.length];
}

/** Pure UI: receives rows and callbacks, owns no data. */
export function StudentTable({ students, onEdit, onDelete, onAction }) {
  return (
    <div className="table-wrapper">
      <table className="table">
        <thead>
          <tr>
            <th>Student</th>
            <th>Roll no.</th>
            <th>Department</th>
            <th>Semester</th>
            <th>Status</th>
            <th aria-label="Actions" />
          </tr>
        </thead>
        <tbody>
          {students.map((student) => {
            const isActive = student.status === 'Active';
            const isGraduated = student.status === 'Graduated';

            return (
              <tr key={student.id}>
                <td>
                  <div className="person">
                    <span className={`avatar tone--${getAvatarTone(student)}`}>
                      {getInitials(student)}
                    </span>
                    <div>
                      <p className="person__name">{student.fullName}</p>
                      <p className="person__sub">{student.email}</p>
                    </div>
                  </div>
                </td>
                <td className="mono">{student.rollNumber}</td>
                <td className="muted">{student.departmentName}</td>
                <td>{student.semester}</td>
                <td>
                  <StudentStatusBadge status={student.status} />
                </td>
                <td>
                  <div className="table__actions">
                    {isActive && (
                      <Button
                        variant="ghost"
                        size="sm"
                        icon={ArrowUpCircle}
                        title="Promote to next semester"
                        onClick={() => onAction('promote', student)}
                      >
                        Promote
                      </Button>
                    )}
                    {isActive && (
                      <Button
                        variant="ghost"
                        size="sm"
                        isIconOnly
                        icon={GraduationCap}
                        title="Graduate"
                        aria-label={`Graduate ${student.fullName}`}
                        onClick={() => onAction('graduate', student)}
                      />
                    )}
                    {isActive && (
                      <Button
                        variant="ghost"
                        size="sm"
                        isIconOnly
                        icon={Ban}
                        title="Suspend"
                        aria-label={`Suspend ${student.fullName}`}
                        onClick={() => onAction('suspend', student)}
                      />
                    )}
                    {student.status === 'Suspended' && (
                      <Button
                        variant="ghost"
                        size="sm"
                        icon={RotateCcw}
                        onClick={() => onAction('reactivate', student)}
                      >
                        Reactivate
                      </Button>
                    )}
                    {!isGraduated && (
                      <Button
                        variant="ghost"
                        size="sm"
                        isIconOnly
                        icon={Pencil}
                        title="Edit"
                        aria-label={`Edit ${student.fullName}`}
                        onClick={() => onEdit(student)}
                      />
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      isIconOnly
                      icon={Trash2}
                      title="Delete"
                      aria-label={`Delete ${student.fullName}`}
                      onClick={() => onDelete(student)}
                    />
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
