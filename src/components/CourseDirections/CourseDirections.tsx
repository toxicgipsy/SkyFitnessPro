import styles from './CourseDirections.module.css';

export default function CourseDirections({ items }: { items: string[] }) {
  return (
    <section className={styles.section} aria-labelledby="course-directions">
      <h2 id="course-directions" className={styles.heading}>
        Направления
      </h2>
      <ul className={styles.list}>
        {items.map((item) => (
          <li key={item} className={styles.item}>
            <img src="/icons/sparkle.svg" width="26" height="26" alt="" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
