import { useState } from 'react';
import { Button, Modal, SelectField, TextField, firstError, useToast } from '../../components/ui';
import { MAX_SEMESTER } from './studentApi';

const EMPTY_GUID = '00000000-0000-0000-0000-000000000000';

const EMPTY_STUDENT = {
  firstName: '',
  lastName: '',
  email: '',
  rollNumber: '',
  departmentId: '',
  semester: '1',
};

const SEMESTER_OPTIONS = Array.from({ length: MAX_SEMESTER }, (_, index) => ({
  value: String(index + 1),
  label: `Semester ${index + 1}`,
}));

function toFormValues(student) {
  return student ? { ...student, semester: String(student.semester) } : EMPTY_STUDENT;
}

export function StudentForm({ student, departments, isOpen, onClose, onSubmit }) {
  const [values, setValues] = useState(() => toFormValues(student));
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const toast = useToast();

  const isEditing = Boolean(student);
  const departmentOptions = departments.map((department) => ({
    value: department.id,
    label: `${department.code} · ${department.name}`,
  }));

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    setFieldErrors({});

    // Send only what the API expects. No department → empty Guid, so the validator says "Please choose".
    const request = {
      firstName: values.firstName,
      lastName: values.lastName,
      email: values.email,
      departmentId: values.departmentId || EMPTY_GUID,
      semester: Number(values.semester),
      ...(isEditing ? {} : { rollNumber: values.rollNumber }),
    };

    try {
      await onSubmit(request);
      onClose();
    } catch (error) {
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
      title={isEditing ? `Edit ${student.fullName}` : 'Admit a new student'}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSaving}>
            Cancel
          </Button>
          <Button type="submit" form="student-form" isLoading={isSaving}>
            {isEditing ? 'Save changes' : 'Admit student'}
          </Button>
        </>
      }
    >
      <form id="student-form" className="form" onSubmit={handleSubmit} noValidate>
        <TextField
          label="First name"
          name="firstName"
          value={values.firstName}
          onChange={handleChange}
          error={firstError(fieldErrors, 'firstName')}
          autoFocus
        />
        <TextField
          label="Last name"
          name="lastName"
          value={values.lastName}
          onChange={handleChange}
          error={firstError(fieldErrors, 'lastName')}
        />
        <TextField
          label="Email"
          name="email"
          type="email"
          value={values.email}
          onChange={handleChange}
          error={firstError(fieldErrors, 'email')}
          isFullWidth
        />
        <TextField
          label="Roll number"
          name="rollNumber"
          value={values.rollNumber}
          onChange={handleChange}
          error={firstError(fieldErrors, 'rollNumber')}
          hint={isEditing ? 'Roll number never changes after admission.' : 'e.g. MCA24015'}
          disabled={isEditing}
        />
        <SelectField
          label="Semester"
          name="semester"
          value={values.semester}
          onChange={handleChange}
          error={firstError(fieldErrors, 'semester')}
          options={SEMESTER_OPTIONS}
        />
        <SelectField
          label="Department"
          name="departmentId"
          value={values.departmentId}
          onChange={handleChange}
          error={firstError(fieldErrors, 'departmentId')}
          options={departmentOptions}
          placeholder="Choose a department"
          isFullWidth
        />
      </form>
    </Modal>
  );
}
