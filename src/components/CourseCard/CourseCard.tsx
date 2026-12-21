import { Link, useSearchParams } from 'react-router';
import type { CSSProperties } from 'react';
import Button from '@/components/Button/Button';
import CourseProgress from '@/components/CourseProgress/CourseProgress';
import CourseBadge from '@/components/CourseBadge/CourseBadge';
import type { CoursePreview } from '@/types/course';
import styles from './CourseCard.module.css';

type CourseCardProps = {
  course: CoursePreview;
  loading?: 'eager' | 'lazy';
  onAddCourse?: (courseId: string) => void;
  enrollment?: {
    progress: number;
    onRemove: () => void;
    onStart: () => void;
    isPending?: boolean;
  };
};

export default function CourseCard({
  course,
  loading = 'lazy',
  onAddCourse,
  enrollment,
}: CourseCardProps) {
  const [params] = useSearchParams();
  const previewMode = params.get('preview');
  const detailsPath = `/courses/${course.id}${previewMode === 'guest' || previewMode === 'member' ? `?preview=${previewMode}` : ''}`;
  return (
    <article
      className={`${styles.card} ${enrollment ? styles.enrolled : ''}`}
      aria-labelledby={`course-${course.id}`}
      style={{ '--course-accent': course.accentColor } as CSSProperties}
    >
      <div className={styles.media}>
        <Link
          to={detailsPath}
          aria-label={`О курсе «${course.title}»`}
          className={styles.imageLink}
        >
          <img
            className={styles.image}
            src={course.image}
            alt=""
            width="360"
            height="325"
            loading={loading}
            decoding="async"
          />
        </Link>
        <button
          className={styles.addButton}
          type="button"
          aria-label={`${enrollment ? 'Удалить' : 'Добавить'} курс «${course.title}»`}
          title={enrollment ? 'Удалить курс' : 'Добавить курс'}
          disabled={enrollment?.isPending}
          onClick={
            enrollment ? enrollment.onRemove : () => onAddCourse?.(course.id)
          }
        >
          <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
            <circle cx="14" cy="14" r="14" fill="white" />
            <path
              d={enrollment ? 'M7.5 14h13' : 'M14 7.5v13M7.5 14h13'}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            />
          </svg>
        </button>
      </div>
      <div className={styles.body}>
        <h2 id={`course-${course.id}`} className={styles.title}>
          <Link className={styles.titleLink} to={detailsPath}>
            {course.title}
          </Link>
        </h2>
        <ul className={styles.badges} aria-label="О курсе">
          <CourseBadge icon="/icons/calendar.svg">
            {course.durationDays} дней
          </CourseBadge>
          <CourseBadge icon="/icons/time.svg">
            {course.dailyMinutes.from}-{course.dailyMinutes.to} мин/день
          </CourseBadge>
          <CourseBadge icon="/icons/difficulty.svg">Сложность</CourseBadge>
        </ul>
        {enrollment && (
          <>
            <CourseProgress value={enrollment.progress} />
            <Button
              className={styles.startButton}
              disabled={enrollment.isPending}
              onClick={enrollment.onStart}
            >
              {enrollment.progress >= 100
                ? 'Начать заново'
                : enrollment.progress > 0
                  ? 'Продолжить'
                  : 'Начать тренировки'}
            </Button>
          </>
        )}
      </div>
    </article>
  );
}
