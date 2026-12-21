import styles from './CourseDescription.module.css';

export default function CourseDescription({ text }: { text: string }) {
  return (
    <details className={styles.description}>
      <summary className={styles.summary}>Подробнее о курсе</summary>
      <p className={styles.text}>{text}</p>
    </details>
  );
}
