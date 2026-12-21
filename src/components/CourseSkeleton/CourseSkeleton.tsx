import styles from './CourseSkeleton.module.css';

export default function CourseSkeleton() {
  return (
    <div className={styles.card} aria-hidden="true">
      <span className={styles.cover} />
      <div className={styles.body}>
        <span className={styles.title} />
        <span className={styles.line} />
        <span className={styles.badge} />
      </div>
    </div>
  );
}
