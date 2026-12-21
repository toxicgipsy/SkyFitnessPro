import { Link, useNavigate, useParams } from 'react-router';
import useApp from '@/hooks/useApp';
import useCourseDetails from '@/hooks/useCourseDetails';
import { profilePreviewUser } from '@/data/profilePreview';
import ProfileLoading from '@/components/ProfileLoading/ProfileLoading';
import Button from '@/components/Button/Button';
import Container from '@/components/Container/Container';
import SiteHeader from '@/components/SiteHeader/SiteHeader';
import CoursePage from '@/pages/CoursePage/CoursePage';

export default function CourseRoute() {
  const app = useApp();
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { course, error, isNotFound, retry } = useCourseDetails(
    courseId,
    app.isPreview,
  );
  if (isNotFound)
    return (
      <>
        <SiteHeader onSignIn={() => app.openAuth()} />
        <main>
          <Container>
            <h1>Курс не найден</h1>
            <Link to="/">На главную</Link>
          </Container>
        </main>
      </>
    );
  if (error)
    return (
      <>
        <SiteHeader
          user={app.user}
          onSignIn={() => app.openAuth()}
          onSignOut={app.signOut}
        />
        <main>
          <Container>
            <h1>Не удалось открыть курс</h1>
            <p role="alert">{error}</p>
            <Button onClick={retry}>Повторить загрузку</Button>
          </Container>
        </main>
      </>
    );
  if (!course) return <ProfileLoading heading="Курс" />;
  const isAdded = app.isMemberPreview
    ? false
    : Boolean(app.session.user?.selectedCourses.includes(course.id));
  return (
    <CoursePage
      course={course}
      user={app.isMemberPreview ? profilePreviewUser : app.user}
      onSignIn={() =>
        app.openAuth('signin', { type: 'add-course', courseId: course.id })
      }
      onAddCourse={() => {
        void app.requestCourseAdd(course.id);
      }}
      onProfile={() =>
        navigate(`/profile${app.isMemberPreview ? '?preview=member' : ''}`)
      }
      onSignOut={app.signOut}
      isAdded={isAdded}
      isPending={
        app.addingCourseId === course.id || app.session.status === 'loading'
      }
      onOpenCourse={() =>
        navigate(`/profile?course=${encodeURIComponent(course.id)}`)
      }
    />
  );
}
