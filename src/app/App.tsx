import { useCallback, useEffect, useState } from 'react';
import {
  Link,
  Route,
  Routes,
  useLocation,
  useNavigate,
  Navigate,
  useParams,
  useSearchParams,
} from 'react-router';
import { apiBaseUrl } from '@/config/environment';
import { getCourse } from '@/api/profileApi';
import { toCoursePreview } from '@/utils/coursePresentation';
import type { CourseDetails } from '@/types/course';
import useSession from '@/hooks/useSession';
import ProfilePreview from '@/pages/ProfilePage/ProfilePreview';
import ConnectedProfile from '@/pages/ProfilePage/ConnectedProfile';
import ProfileLoading from '@/components/ProfileLoading/ProfileLoading';
import WorkoutPage from '@/pages/WorkoutPage/WorkoutPage';
import ConnectedWorkout from '@/pages/WorkoutPage/ConnectedWorkout';
import Button from '@/components/Button/Button';
import { profilePreviewUser } from '@/data/profilePreview';
import type { UserPreview } from '@/types/user';
import HomePage from '@/pages/HomePage/HomePage';
import CoursePage from '@/pages/CoursePage/CoursePage';
import Container from '@/components/Container/Container';
import SiteHeader from '@/components/SiteHeader/SiteHeader';
import { courseDetails } from '@/data/courseDetails';

function CourseRoute({
  onSignOut,
  user: sessionUser,
}: {
  onSignOut: () => void;
  user?: UserPreview;
}) {
  const navigate = useNavigate();
  const { courseId } = useParams();
  const [searchParams] = useSearchParams();
  const fixture = courseDetails.find((item) => item.id === courseId);
  const [course, setCourse] = useState<CourseDetails | undefined>(fixture);
  const [error, setError] = useState('');
  useEffect(() => {
    if (fixture || !courseId || !apiBaseUrl) return;
    const controller = new AbortController();
    getCourse(courseId, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        const preview = toCoursePreview(data);
        const appearance = courseDetails.find(
          (item) => item.image === preview.image,
        );
        setCourse({
          ...appearance,
          ...preview,
          fitting: data.fitting,
          directions: data.directions,
        });
      })
      .catch((reason: unknown) => {
        if (!controller.signal.aborted)
          setError(
            reason instanceof Error
              ? reason.message
              : 'Не удалось загрузить курс.',
          );
      });
    return () => controller.abort();
  }, [fixture, courseId]);
  if (error)
    return (
      <>
        <SiteHeader user={sessionUser} onSignOut={onSignOut} />
        <main>
          <Container>
            <h1>Не удалось открыть курс</h1>
            <p role="alert">{error}</p>
            <Link to="/">На главную</Link>
          </Container>
        </main>
      </>
    );
  if (!course && apiBaseUrl) return <ProfileLoading heading="Курс" />;
  if (!course) return <NotFound />;
  const isPreview = searchParams.get('preview') === 'member';
  const user = isPreview ? profilePreviewUser : sessionUser;
  return (
    <CoursePage
      course={course}
      user={user}
      onProfile={() =>
        navigate(`/profile${isPreview ? '?preview=member' : ''}`)
      }
      onSignOut={onSignOut}
    />
  );
}

function NotFound() {
  return (
    <>
      <SiteHeader />
      <main>
        <Container>
          <h1>Страница не найдена</h1>
          <Link to="/">Вернуться на главную</Link>
        </Container>
      </main>
    </>
  );
}

export default function App() {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const session = useSession();
  const { signOut: clearSession } = session;
  const isPreview = new URLSearchParams(search).get('preview') === 'member';
  const signOut = useCallback(() => {
    clearSession();
    navigate('/');
  }, [clearSession, navigate]);
  const user: UserPreview | undefined = session.user
    ? { name: session.user.email.split('@')[0], email: session.user.email }
    : undefined;
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  const profile = isPreview ? (
    <ProfilePreview onSignOut={signOut} />
  ) : session.status === 'loading' ? (
    <ProfileLoading />
  ) : session.status === 'error' ? (
    <Container>
      <main>
        <h1>Профиль</h1>
        <p role="alert">{session.error}</p>
        <Button onClick={session.retry}>Повторить</Button>
      </main>
    </Container>
  ) : session.user && session.token ? (
    <ConnectedProfile
      key={session.token}
      user={session.user}
      token={session.token}
      onCourseRemoved={session.removeSelectedCourse}
      onSignOut={signOut}
    />
  ) : (
    <Navigate to="/" replace />
  );
  return (
    <Routes>
      <Route
        path="/"
        element={
          <HomePage
            user={user}
            onSignOut={signOut}
            onProfile={() => navigate('/profile')}
          />
        }
      />
      <Route
        path="/courses/:courseId"
        element={<CourseRoute key={pathname} user={user} onSignOut={signOut} />}
      />
      <Route path="/profile" element={profile} />
      <Route
        path="/courses/:courseId/workouts/:workoutId"
        element={
          <WorkoutRoute
            key={pathname}
            isPreview={isPreview}
            user={session.user ? user : undefined}
            token={session.token}
            selectedCourses={session.user?.selectedCourses ?? []}
            isLoading={session.status === 'loading'}
            onSignOut={signOut}
          />
        }
      />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function WorkoutRoute({
  isPreview,
  user,
  token,
  selectedCourses,
  isLoading,
  onSignOut,
}: {
  isPreview: boolean;
  user?: UserPreview;
  token: string | null;
  selectedCourses: string[];
  isLoading: boolean;
  onSignOut: () => void;
}) {
  const { courseId, workoutId } = useParams();
  if (isPreview)
    return (
      <WorkoutPage
        workout={{
          _id: 'preview-workout',
          name: 'Тренировка 1',
          video: '',
          exercises: [],
        }}
        initialProgress={[]}
        user={profilePreviewUser}
        isPreview
        onSignOut={onSignOut}
        onSave={async () => {}}
      />
    );
  if (isLoading) return <ProfileLoading />;
  if (
    !user ||
    !token ||
    !courseId ||
    !workoutId ||
    !selectedCourses.includes(courseId)
  )
    return <Navigate to="/profile" replace />;
  return (
    <ConnectedWorkout
      courseId={courseId}
      workoutId={workoutId}
      token={token}
      user={user}
      onSignOut={onSignOut}
    />
  );
}
