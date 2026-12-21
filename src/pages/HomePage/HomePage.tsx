import Container from '@/components/Container/Container';
import CourseCard from '@/components/CourseCard/CourseCard';
import HomeHero from '@/components/HomeHero/HomeHero';
import ScrollToTop from '@/components/ScrollToTop/ScrollToTop';
import SiteHeader from '@/components/SiteHeader/SiteHeader';
import { previewCourses } from '@/data/courses';
import type { CoursePreview } from '@/types/course';
import styles from './HomePage.module.css';

type HomePageProps = {
  courses?: CoursePreview[];
  onSignIn?: () => void;
  onAddCourse?: (courseId: string) => void;
};

export default function HomePage({
  courses = previewCourses,
  onSignIn,
  onAddCourse,
}: HomePageProps) {
  return (
    <>
      <SiteHeader onSignIn={onSignIn} />
      <main id="main-content">
        <Container>
          <HomeHero />
          <section className={styles.catalog} aria-label="Курсы тренировок">
            <ul className={styles.grid}>
              {courses.map((course, index) => (
                <li key={course.id}>
                  <CourseCard
                    course={course}
                    loading={index < 3 ? 'eager' : 'lazy'}
                    onAddCourse={onAddCourse}
                  />
                </li>
              ))}
            </ul>
          </section>
          <ScrollToTop />
        </Container>
      </main>
    </>
  );
}
