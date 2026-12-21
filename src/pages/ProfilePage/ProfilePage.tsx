import { Link } from 'react-router';
import Container from '@/components/Container/Container';
import Button from '@/components/Button/Button';
import CourseCard from '@/components/CourseCard/CourseCard';
import CourseGrid from '@/components/CourseGrid/CourseGrid';
import ProfileSummary from '@/components/ProfileSummary/ProfileSummary';
import ScrollToTop from '@/components/ScrollToTop/ScrollToTop';
import SiteHeader from '@/components/SiteHeader/SiteHeader';
import type { EnrolledCourse } from '@/types/course';
import type { UserPreview } from '@/types/user';
import styles from './ProfilePage.module.css';

type ProfilePageProps = {
  user: UserPreview;
  courses: EnrolledCourse[];
  onSignOut: () => void;
  onRemoveCourse: (courseId: string) => void;
  onStartWorkout: (courseId: string) => void;
  onOpenCourse: (courseId: string) => void;
  pendingCourseId?: string;
  error?: string;
  onRetry?: () => void;
};

export default function ProfilePage({
  user,
  courses,
  onSignOut,
  onRemoveCourse,
  onStartWorkout,
  onOpenCourse,
  pendingCourseId,
  error,
  onRetry,
}: ProfilePageProps) {
  return (
    <>
      <SiteHeader user={user} showTagline={false} onSignOut={onSignOut} />
      <main className={styles.main}>
        <Container>
          <h1 className={styles.heading}>Профиль</h1>
          <ProfileSummary user={user} onSignOut={onSignOut} />
          <section className={styles.courses} aria-labelledby="my-courses">
            <h2 id="my-courses" className={styles.heading}>
              Мои курсы
            </h2>
            {error && (
              <div className={styles.error}>
                <p role="alert">{error}</p>
                {onRetry && !courses.length && (
                  <Button onClick={onRetry}>Повторить загрузку</Button>
                )}
              </div>
            )}
            {courses.length ? (
              <CourseGrid>
                {courses.map(({ course, progress }, index) => (
                  <li key={course.id}>
                    <CourseCard
                      course={course}
                      loading={index < 3 ? 'eager' : 'lazy'}
                      onOpenCourse={() => onOpenCourse(course.id)}
                      enrollment={{
                        progress,
                        onRemove: () => onRemoveCourse(course.id),
                        onStart: () => onStartWorkout(course.id),
                        isPending: Boolean(pendingCourseId),
                      }}
                    />
                  </li>
                ))}
              </CourseGrid>
            ) : (
              !error && (
                <div className={styles.empty}>
                  <p>У вас пока нет курсов</p>
                  <Link to="/">Выбрать курс</Link>
                </div>
              )
            )}
          </section>
          <div className={styles.toTop}>
            <ScrollToTop />
          </div>
        </Container>
      </main>
    </>
  );
}
