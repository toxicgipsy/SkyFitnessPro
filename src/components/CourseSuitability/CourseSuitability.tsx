import styles from './CourseSuitability.module.css';

export default function CourseSuitability({ items }: { items: string[] }) {
  return (
    <section className={styles.section} aria-labelledby="course-fitting">
      <h2 id="course-fitting" className={styles.heading}>
        Подойдет для вас, если:
      </h2>
      <ol className={styles.list}>
        {items.map((item, index) => (
          <li key={item} className={styles.item}>
            <span className={styles.number} aria-hidden="true">
              {index + 1}
            </span>
            <p>{item}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
