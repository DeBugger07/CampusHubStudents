import { useState } from 'react';
import { Building2, Pencil, Plus, Trash2 } from 'lucide-react';
import {
  Badge,
  Button,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  LoadingBlock,
  PageHeader,
  useToast,
} from '../../components/ui';
import { DepartmentForm } from './DepartmentForm';
import { useDepartments } from './useDepartments';

export default function DepartmentsPage() {
  const {
    departments,
    isLoading,
    error,
    reload,
    createDepartment,
    updateDepartment,
    deleteDepartment,
  } = useDepartments();
  const toast = useToast();

  const [formState, setFormState] = useState({ isOpen: false, department: null });
  const [departmentToDelete, setDepartmentToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const openCreateForm = () => setFormState({ isOpen: true, department: null });
  const openEditForm = (department) => setFormState({ isOpen: true, department });
  const closeForm = () => setFormState({ isOpen: false, department: null });

  const handleSubmit = async (values) => {
    if (formState.department) {
      await updateDepartment(formState.department.id, values);
      toast.success('Department updated', values.name);
    } else {
      await createDepartment(values);
      toast.success('Department created', values.name);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteDepartment(departmentToDelete.id);
      toast.success('Department deleted', departmentToDelete.name);
    } catch (deleteError) {
      // 409: "Cannot delete ... because it still has students" comes straight from the domain.
      toast.error(deleteError.title ?? 'Could not delete', deleteError.message);
    } finally {
      setIsDeleting(false);
      setDepartmentToDelete(null);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Reference unit · Easy"
        title="Departments"
        description="Academic departments of the college. Copy this feature for a simple CRUD unit."
        actions={
          <Button icon={Plus} onClick={openCreateForm}>
            New department
          </Button>
        }
      />

      <section className="card">
        {isLoading && <LoadingBlock />}
        {!isLoading && error && <ErrorState error={error} onRetry={reload} />}
        {!isLoading && !error && departments.length === 0 && (
          <EmptyState
            icon={Building2}
            title="No departments yet"
            description="Create the first department to get started."
          />
        )}
        {!isLoading && !error && departments.length > 0 && (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Name</th>
                  <th>Head of department</th>
                  <th>Students</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {departments.map((department) => (
                  <tr key={department.id}>
                    <td>
                      <Badge tone="primary">{department.code}</Badge>
                    </td>
                    <td className="person__name">{department.name}</td>
                    <td className="muted">{department.headOfDepartment}</td>
                    <td>{department.studentCount}</td>
                    <td>
                      <div className="table__actions">
                        <Button
                          variant="ghost"
                          size="sm"
                          isIconOnly
                          icon={Pencil}
                          aria-label={`Edit ${department.name}`}
                          onClick={() => openEditForm(department)}
                        />
                        <Button
                          variant="ghost"
                          size="sm"
                          isIconOnly
                          icon={Trash2}
                          aria-label={`Delete ${department.name}`}
                          onClick={() => setDepartmentToDelete(department)}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {formState.isOpen && (
        <DepartmentForm
          key={formState.department?.id ?? 'new'}
          isOpen={formState.isOpen}
          department={formState.department}
          onClose={closeForm}
          onSubmit={handleSubmit}
        />
      )}

      <ConfirmDialog
        isOpen={Boolean(departmentToDelete)}
        title="Delete department?"
        message={`"${departmentToDelete?.name}" will be removed permanently. Departments that still have students cannot be deleted.`}
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setDepartmentToDelete(null)}
      />
    </>
  );
}
