import Container from '@/components/Container/Container';
import SiteHeader from '@/components/SiteHeader/SiteHeader';
import CourseDescription from '@/components/CourseDescription/CourseDescription';
import CourseHero from '@/components/CourseHero/CourseHero';
import CourseSuitability from '@/components/CourseSuitability/CourseSuitability';
import CourseDirections from '@/components/CourseDirections/CourseDirections';
import CourseJoin from '@/components/CourseJoin/CourseJoin';
import type { CourseDetails } from '@/types/course';
import type { UserPreview } from '@/types/user';
import styles from './CoursePage.module.css';

type CoursePageProps = {
  course: CourseDetails;
  isAdded?: boolean;
  isPending?: boolean;
  onOpenCourse?: () => void;
  user?: UserPreview;
  onSignIn?: () => void;
  onAddCourse?: () => void;
  onProfile?: () => void;
  onSignOut?: () => void;
};

export default function CoursePage({
  course,
  isAdded,
  isPending,
  onOpenCourse,
  user,
  onSignIn,
  onAddCourse,
  onProfile,
  onSignOut,
}: CoursePageProps) {
  return (
    <div className={styles.page}>
      <SiteHeader
        user={user}
        onSignIn={onSignIn}
        onProfile={onProfile}
        onSignOut={onSignOut}
      />
      <main className={styles.main}>
        <Container>
          <CourseHero course={course} />
          {course.fitting && <CourseSuitability items={course.fitting} />}
          {course.directions && <CourseDirections items={course.directions} />}
          {course.description && (
            <CourseDescription text={course.description} />
          )}
          <CourseJoin
            isAuthenticated={Boolean(user)}
            isAdded={isAdded}
            isPending={isPending}
            onOpenCourse={onOpenCourse}
            onSignIn={onSignIn}
            onAddCourse={onAddCourse}
          />
        </Container>
      </main>
    </div>
  );
}
