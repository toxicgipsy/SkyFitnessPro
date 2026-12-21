import { useId, useState } from 'react';
import styles from './CourseDescription.module.css';

export default function CourseDescription({ text }: { text: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const id = useId();
  return (
    <section className={styles.description}>
      <h2 className={styles.heading}>
        <button
          type="button"
          className={styles.summary}
          aria-expanded={isOpen}
          aria-controls={id}
          onClick={() => setIsOpen((open) => !open)}
        >
          Подробнее о курсе
          <span className={styles.icon} aria-hidden="true" />
        </button>
      </h2>
      <div
        id={id}
        className={styles.content}
        data-open={isOpen}
        inert={!isOpen}
        aria-hidden={!isOpen}
      >
        <div className={styles.inner}>
          <p className={styles.text}>{text}</p>
        </div>
      </div>
    </section>
  );
}
