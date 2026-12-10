import { AlertCircle } from 'lucide-react';
import { classNames } from '../../lib/format';

export function Field({ label, htmlFor, error, hint, required, children, className }) {
  return (
    <div className={className}>
      {label ? (
        <label className="label" htmlFor={htmlFor}>
          {label} {required ? <span className="text-rose-500">*</span> : null}
        </label>
      ) : null}
      {children}
      {error ? (
        <p className="field-error">
          <AlertCircle size={12} className="mt-[1px] shrink-0" />
          {error}
        </p>
      ) : hint ? (
        <p className="hint">{hint}</p>
      ) : null}
    </div>
  );
}

export function Input({ label, id, error, hint, required, className, ...props }) {
  return (
    <Field label={label} htmlFor={id} error={error} hint={hint} required={required} className={className}>
      <input
        id={id}
        required={required}
        className={classNames('input', error && 'input-error')}
        {...props}
      />
    </Field>
  );
}

export function Select({ label, id, error, hint, required, options = [], placeholder, className, ...props }) {
  return (
    <Field label={label} htmlFor={id} error={error} hint={hint} required={required} className={className}>
      <select
        id={id}
        required={required}
        className={classNames('input appearance-none bg-[length:16px] bg-[right_12px_center] bg-no-repeat pr-9', error && 'input-error')}
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%236C6878' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
        }}
        {...props}
      >
        {placeholder ? <option value="">{placeholder}</option> : null}
        {options.map((option) => {
          const value = typeof option === 'string' ? option : option.value;
          const labelText = typeof option === 'string' ? option : option.label;
          return (
            <option key={value} value={value}>
              {labelText}
            </option>
          );
        })}
      </select>
    </Field>
  );
}

export function Textarea({ label, id, error, hint, required, className, ...props }) {
  return (
    <Field label={label} htmlFor={id} error={error} hint={hint} required={required} className={className}>
      <textarea
        id={id}
        required={required}
        className={classNames('textarea', error && 'input-error')}
        {...props}
      />
    </Field>
  );
}
