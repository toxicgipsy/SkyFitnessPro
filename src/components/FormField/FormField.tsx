import { useId, type InputHTMLAttributes } from 'react';
import styles from './FormField.module.css';

type FormFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  invalid?: boolean;
  errorId?: string;
  visibleLabel?: boolean;
};

export default function FormField({
  label,
  invalid = false,
  errorId,
  visibleLabel = false,
  id: providedId,
  className,
  ...props
}: FormFieldProps) {
  const generatedId = useId();
  const id = providedId ?? generatedId;
  return (
    <div className={styles.field}>
      <label
        htmlFor={id}
        className={visibleLabel ? styles.label : styles.hidden}
      >
        {label}
      </label>
      <input
        {...props}
        id={id}
        className={[styles.input, invalid ? styles.invalid : '', className]
          .filter(Boolean)
          .join(' ')}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? errorId : undefined}
      />
    </div>
  );
}
