import Container from '@/components/Container/Container';
import Button from '@/components/Button/Button';
import CourseSkeleton from '@/components/CourseSkeleton/CourseSkeleton';
import CourseGrid from '@/components/CourseGrid/CourseGrid';
import CourseCard from '@/components/CourseCard/CourseCard';
import HomeHero from '@/components/HomeHero/HomeHero';
import ScrollToTop from '@/components/ScrollToTop/ScrollToTop';
import SiteHeader from '@/components/SiteHeader/SiteHeader';
import { previewCourses } from '@/data/courses';
import type { UserPreview } from '@/types/user';
import type { CoursePreview } from '@/types/course';
import styles from './HomePage.module.css';

type HomePageProps = {
  courses?: CoursePreview[];
  selectedCourseIds?: string[];
  addingCourseId?: string;
  sessionLoading?: boolean;
  isLoading?: boolean;
  error?: string;
  onRetry?: () => void;
  user?: UserPreview;
  onSignOut?: () => void;
  onProfile?: () => void;
  onSignIn?: () => void;
  onAddCourse?: (courseId: string) => void;
};

export default function HomePage({
  courses = previewCourses,
  selectedCourseIds = [],
  addingCourseId,
  sessionLoading,
  isLoading = false,
  error,
  onRetry,
  user,
  onSignOut,
  onProfile,
  onSignIn,
  onAddCourse,
}: HomePageProps) {
  return (
    <>
      <SiteHeader
        onSignIn={onSignIn}
        user={user}
        onSignOut={onSignOut}
        onProfile={onProfile}
      />
      <main id="main-content">
        <Container>
          <HomeHero />
          <section className={styles.catalog} aria-label="Курсы тренировок">
            {error && (
              <div className={styles.error}>
                <p role="alert">{error}</p>
                <Button onClick={onRetry}>Повторить загрузку</Button>
              </div>
            )}
            {isLoading ? (
              <div role="status" aria-label="Загрузка курсов" aria-busy="true">
                <CourseGrid>
                  {[0, 1, 2, 3, 4].map((id) => (
                    <li key={id}>
                      <CourseSkeleton />
                    </li>
                  ))}
                </CourseGrid>
              </div>
            ) : (
              !error && (
                <CourseGrid>
                  {courses.map((course, index) => (
                    <li key={course.id}>
                      <CourseCard
                        animated
                        course={course}
                        loading={index < 3 ? 'eager' : 'lazy'}
                        onAddCourse={onAddCourse}
                        isAdded={selectedCourseIds.includes(course.id)}
                        isAdding={
                          addingCourseId === course.id || sessionLoading
                        }
                        detailsHref={
                          selectedCourseIds.includes(course.id)
                            ? `/profile?course=${encodeURIComponent(course.id)}`
                            : undefined
                        }
                      />
                    </li>
                  ))}
                </CourseGrid>
              )
            )}
          </section>
          <ScrollToTop />
        </Container>
      </main>
    </>
  );
}
