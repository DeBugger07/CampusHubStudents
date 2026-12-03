import { useState } from 'react';
import { Button, Modal, TextField, firstError, useToast } from '../../components/ui';

const EMPTY_DEPARTMENT = { name: '', code: '', headOfDepartment: '' };

/**
 * Create / edit form in a modal. The parent passes `department` to edit, or nothing to create.
 * The parent should render it with key={department?.id ?? 'new'} so the form resets between uses.
 */
export function DepartmentForm({ department, isOpen, onClose, onSubmit }) {
  const [values, setValues] = useState(() => (department ? { ...department } : EMPTY_DEPARTMENT));
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const toast = useToast();

  const isEditing = Boolean(department);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    setFieldErrors({});

    try {
      await onSubmit({
        name: values.name,
        code: values.code,
        headOfDepartment: values.headOfDepartment,
      });
      onClose();
    } catch (error) {
      // 400 → show the server's messages under each field. 409 / others → toast.
      if (error.isValidationError) {
        setFieldErrors(error.fieldErrors);
      } else {
        toast.error(error.title ?? 'Could not save', error.message);
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      title={isEditing ? 'Edit department' : 'New department'}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSaving}>
            Cancel
          </Button>
          <Button type="submit" form="department-form" isLoading={isSaving}>
            {isEditing ? 'Save changes' : 'Create department'}
          </Button>
        </>
      }
    >
      <form id="department-form" className="form" onSubmit={handleSubmit} noValidate>
        <TextField
          label="Department name"
          name="name"
          value={values.name}
          onChange={handleChange}
          error={firstError(fieldErrors, 'name')}
          isFullWidth
          autoFocus
        />
        <TextField
          label="Code"
          name="code"
          value={values.code}
          onChange={handleChange}
          error={firstError(fieldErrors, 'code')}
          hint="Letters only, e.g. MCA"
        />
        <TextField
          label="Head of department"
          name="headOfDepartment"
          value={values.headOfDepartment}
          onChange={handleChange}
          error={firstError(fieldErrors, 'headOfDepartment')}
        />
      </form>
    </Modal>
  );
}
