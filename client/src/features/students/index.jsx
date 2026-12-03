import { useState } from 'react';
import { Plus, Users } from 'lucide-react';
import {
  Button,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  LoadingBlock,
  PageHeader,
  Pagination,
  SearchInput,
  useToast,
} from '../../components/ui';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { useDepartments } from '../departments/useDepartments';
import { STUDENT_STATUSES } from './studentApi';
import { StudentForm } from './StudentForm';
import { StudentTable } from './StudentTable';
import { useStudents } from './useStudents';

const PAGE_SIZE = 8;

const ACTION_MESSAGES = {
  promote: 'promoted to the next semester',
  graduate: 'marked as graduated',
  suspend: 'suspended',
  reactivate: 'reactivated',
};

export default function StudentsPage() {
  const toast = useToast();
  const { departments } = useDepartments();

  const [searchText, setSearchText] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const search = useDebouncedValue(searchText);

  const students = useStudents({ search, departmentId, status, page, pageSize: PAGE_SIZE });

  const [formState, setFormState] = useState({ isOpen: false, student: null });
  const [studentToDelete, setStudentToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Any filter change goes back to page 1.
  const changeFilter = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  const actionHandlers = {
    promote: students.promoteStudent,
    graduate: students.graduateStudent,
    suspend: students.suspendStudent,
    reactivate: students.reactivateStudent,
  };

  const handleAction = async (action, student) => {
    try {
      await actionHandlers[action](student.id);
      toast.success(`${student.fullName} ${ACTION_MESSAGES[action]}`);
    } catch (error) {
      // 409 from the domain, e.g. "Student is already in the final semester."
      toast.error(error.title ?? 'Action failed', error.message);
    }
  };

  const handleSubmit = async (values) => {
    if (formState.student) {
      await students.updateStudent(formState.student.id, values);
      toast.success('Student updated', `${values.firstName} ${values.lastName}`);
    } else {
      await students.createStudent(values);
      toast.success('Student admitted', `${values.firstName} ${values.lastName}`);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await students.deleteStudent(studentToDelete.id);
      toast.success('Student deleted', studentToDelete.fullName);
    } catch (error) {
      toast.error(error.title ?? 'Could not delete', error.message);
    } finally {
      setIsDeleting(false);
      setStudentToDelete(null);
    }
  };

  const hasFilters = Boolean(searchText || departmentId || status);

  return (
    <>
      <PageHeader
        eyebrow="Reference unit · Hard"
        title="Students"
        description="Search, filter and page through students. Business rules live in the Student entity."
        actions={
          <Button icon={Plus} onClick={() => setFormState({ isOpen: true, student: null })}>
            Admit student
          </Button>
        }
      />

      <section className="card">
        <div className="toolbar">
          <SearchInput
            value={searchText}
            onChange={changeFilter(setSearchText)}
            placeholder="Search name, email or roll number…"
          />
          <select
            className="select select--inline"
            value={departmentId}
            aria-label="Filter by department"
            onChange={(event) => changeFilter(setDepartmentId)(event.target.value)}
          >
            <option value="">All departments</option>
            {departments.map((department) => (
              <option key={department.id} value={department.id}>
                {department.code} · {department.name}
              </option>
            ))}
          </select>
          <select
            className="select select--inline"
            value={status}
            aria-label="Filter by status"
            onChange={(event) => changeFilter(setStatus)(event.target.value)}
          >
            <option value="">All statuses</option>
            {STUDENT_STATUSES.map((statusOption) => (
              <option key={statusOption} value={statusOption}>
                {statusOption}
              </option>
            ))}
          </select>
        </div>

        {students.isLoading && students.items.length === 0 && <LoadingBlock />}
        {!students.isLoading && students.error && (
          <ErrorState error={students.error} onRetry={students.reload} />
        )}
        {!students.isLoading && !students.error && students.items.length === 0 && (
          <EmptyState
            icon={Users}
            title={hasFilters ? 'No students match these filters' : 'No students yet'}
            description={hasFilters ? 'Try a different search or clear the filters.' : undefined}
          />
        )}
        {!students.error && students.items.length > 0 && (
          <>
            <StudentTable
              students={students.items}
              onEdit={(student) => setFormState({ isOpen: true, student })}
              onDelete={setStudentToDelete}
              onAction={handleAction}
            />
            <Pagination
              page={students.page}
              pageSize={students.pageSize}
              totalCount={students.totalCount}
              totalPages={students.totalPages}
              onPageChange={setPage}
            />
          </>
        )}
      </section>

      {formState.isOpen && (
        <StudentForm
          key={formState.student?.id ?? 'new'}
          isOpen={formState.isOpen}
          student={formState.student}
          departments={departments}
          onClose={() => setFormState({ isOpen: false, student: null })}
          onSubmit={handleSubmit}
        />
      )}

      <ConfirmDialog
        isOpen={Boolean(studentToDelete)}
        title="Delete student?"
        message={`${studentToDelete?.fullName} (${studentToDelete?.rollNumber}) will be removed permanently.`}
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setStudentToDelete(null)}
      />
    </>
  );
}
