import { useCallback, useEffect } from 'react';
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
import useSession from '@/hooks/useSession';
import ProfilePreview from '@/pages/ProfilePage/ProfilePreview';
import ConnectedProfile from '@/pages/ProfilePage/ConnectedProfile';
import ProfileLoading from '@/components/ProfileLoading/ProfileLoading';
import WorkoutPage from '@/pages/WorkoutPage/WorkoutPage';
import ConnectedWorkout from '@/pages/WorkoutPage/ConnectedWorkout';
import Button from '@/components/Button/Button';
import { profilePreviewUser } from '@/data/profilePreview';
import type { UserPreview } from '@/types/user';
import ConnectedHome from '@/pages/HomePage/ConnectedHome';
import useCourseDetails from '@/hooks/useCourseDetails';
import CoursePage from '@/pages/CoursePage/CoursePage';
import Container from '@/components/Container/Container';
import SiteHeader from '@/components/SiteHeader/SiteHeader';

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
  const mode = searchParams.get('preview');
  const isPreview = mode === 'guest' || mode === 'member';
  const { course, error, isNotFound, retry } = useCourseDetails(
    courseId,
    isPreview,
  );
  if (isNotFound) return <NotFound />;
  if (error)
    return (
      <>
        <SiteHeader user={sessionUser} onSignOut={onSignOut} />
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
  const isMemberPreview = mode === 'member';
  const user = isMemberPreview ? profilePreviewUser : sessionUser;
  return (
    <CoursePage
      course={course}
      user={user}
      onProfile={() =>
        navigate(`/profile${isMemberPreview ? '?preview=member' : ''}`)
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
          <ConnectedHome
            key={search}
            isPreview={
              new URLSearchParams(search).get('preview') === 'guest' ||
              isPreview
            }
            user={isPreview ? profilePreviewUser : user}
            onSignOut={signOut}
            onProfile={() =>
              navigate(`/profile${isPreview ? '?preview=member' : ''}`)
            }
          />
        }
      />
      <Route
        path="/courses/:courseId"
        element={
          <CourseRoute
            key={`${pathname}${search}`}
            user={user}
            onSignOut={signOut}
          />
        }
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
