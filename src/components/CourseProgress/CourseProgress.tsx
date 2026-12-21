import { useId } from 'react';
import styles from './CourseProgress.module.css';

export default function CourseProgress({
  value,
  label = 'Прогресс',
  className,
}: {
  value: number;
  label?: string;
  className?: string;
}) {
  const id = useId();
  const percentage = Number.isFinite(value)
    ? Math.min(100, Math.max(0, Math.round(value)))
    : 0;
  return (
    <div className={[styles.root, className].filter(Boolean).join(' ')}>
      <label htmlFor={id} className={styles.label}>
        {label} {percentage}%
      </label>
      <progress id={id} className={styles.bar} max="100" value={percentage}>
        {percentage}%
      </progress>
    </div>
  );
}
