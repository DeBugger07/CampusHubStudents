import { useId } from 'react';

/**
 * Label + control + hint/error. Every form in the app uses these,
 * so all forms look and behave the same (consistency is a standard too).
 */
function Field({ id, label, error, hint, isFullWidth, children }) {
  return (
    <div className={isFullWidth ? 'form__full' : undefined}>
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      {children}
      {error ? (
        <p className="field__error">{error}</p>
      ) : (
        hint && <p className="field__hint">{hint}</p>
      )}
    </div>
  );
}

export function TextField({ label, error, hint, isFullWidth, ...inputProps }) {
  const id = useId();
  return (
    <Field id={id} label={label} error={error} hint={hint} isFullWidth={isFullWidth}>
      <input
        id={id}
        className={`input ${error ? 'input--invalid' : ''}`}
        aria-invalid={Boolean(error)}
        {...inputProps}
      />
    </Field>
  );
}

export function SelectField({
  label,
  error,
  hint,
  isFullWidth,
  options,
  placeholder,
  ...selectProps
}) {
  const id = useId();
  return (
    <Field id={id} label={label} error={error} hint={hint} isFullWidth={isFullWidth}>
      <select
        id={id}
        className={`select ${error ? 'select--invalid' : ''}`}
        aria-invalid={Boolean(error)}
        {...selectProps}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

/** Picks the first server message for a field, e.g. fieldErrors.email[0]. */
// eslint-disable-next-line react-refresh/only-export-components -- tiny helper used with these fields
export function firstError(fieldErrors, fieldName) {
  return fieldErrors?.[fieldName]?.[0];
}
