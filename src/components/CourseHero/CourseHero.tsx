import type { CSSProperties } from 'react';
import type { CourseDetails } from '@/types/course';
import styles from './CourseHero.module.css';

export default function CourseHero({ course }: { course: CourseDetails }) {
  return (
    <section
      className={styles.hero}
      style={
        {
          '--course-accent': course.accentColor,
          '--course-banner-color': course.bannerColor ?? course.accentColor,
          '--course-banner-width': `${course.bannerWidth ?? 792}px`,
        } as CSSProperties
      }
      aria-labelledby="course-title"
    >
      <h1 id="course-title" className={styles.title}>
        {course.title}
      </h1>
      <picture className={styles.picture}>
        <source media="(max-width: 767px)" srcSet={course.image} />
        <img
          className={styles.image}
          src={course.banner ?? course.image}
          alt=""
          width={course.bannerWidth ?? 792}
          height={course.banner ? 310 : 325}
          fetchPriority="high"
        />
      </picture>
    </section>
  );
}
