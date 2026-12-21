import { useEffect } from 'react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router';
import useSession from '@/hooks/useSession';
import useApplication from '@/hooks/useApplication';
import { AppContext } from '@/context/AppContext';
import AuthDialog from '@/components/AuthDialog/AuthDialog';
import Notification from '@/components/Notification/Notification';
import Container from '@/components/Container/Container';
import SiteHeader from '@/components/SiteHeader/SiteHeader';
import HomeRoute from '@/routes/HomeRoute';
import CourseRoute from '@/routes/CourseRoute';
import ProfileRoute from '@/routes/ProfileRoute';
import WorkoutRoute from '@/routes/WorkoutRoute';

export default function App() {
  const session = useSession();
  const app = useApplication(session);
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  const authPage =
    session.user && !app.isAuthenticating ? (
      <Navigate to="/profile" replace />
    ) : (
      <HomeRoute />
    );
  return (
    <AppContext.Provider value={app}>
      <Routes>
        <Route path="/" element={<HomeRoute />} />
        <Route
          path="/courses/:courseId"
          element={<CourseRoute key={pathname + search} />}
        />
        <Route path="/profile" element={<ProfileRoute />} />
        <Route
          path="/courses/:courseId/workouts/:workoutId"
          element={<WorkoutRoute />}
        />
        <Route path="/auth/signin" element={authPage} />
        <Route path="/auth/signup" element={authPage} />
        <Route
          path="*"
          element={
            <>
              <SiteHeader
                user={app.user}
                onSignIn={() => app.openAuth()}
                onSignOut={app.signOut}
              />
              <main>
                <Container>
                  <h1>Страница не найдена</h1>
                  <Link to="/">Вернуться на главную</Link>
                </Container>
              </main>
            </>
          }
        />
      </Routes>
      {app.authMode && !session.user && (
        <AuthDialog
          mode={app.authMode}
          onModeChange={app.changeAuthMode}
          onClose={app.closeAuth}
          onSignIn={app.onAuthenticated}
        />
      )}
      {app.notice && (
        <Notification notice={app.notice} onDismiss={app.dismissNotice} />
      )}
    </AppContext.Provider>
  );
}
