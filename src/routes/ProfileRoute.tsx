import { Link, Navigate, useLocation, useSearchParams } from 'react-router';
import useApp from '@/hooks/useApp';
import ProfilePreview from '@/pages/ProfilePage/ProfilePreview';
import ConnectedProfile from '@/pages/ProfilePage/ConnectedProfile';
import ProfileLoading from '@/components/ProfileLoading/ProfileLoading';
import Container from '@/components/Container/Container';
import Button from '@/components/Button/Button';

export default function ProfileRoute() {
  const app = useApp();
  const location = useLocation();
  const [params] = useSearchParams();
  if (app.isSigningOut) return <Navigate to="/" replace />;
  if (app.isMemberPreview) return <ProfilePreview onSignOut={app.signOut} />;
  if (app.session.status === 'loading') return <ProfileLoading />;
  if (app.session.status === 'error')
    return (
      <Container>
        <main>
          <h1>Профиль</h1>
          <p role="alert">{app.session.error}</p>
          <Button onClick={app.session.retry}>Повторить</Button>
          <Button variant="outline" onClick={app.signOut}>
            Выйти
          </Button>
          <p>
            <Link to="/">На главную</Link>
          </p>
        </main>
      </Container>
    );
  if (!app.session.user || !app.session.token)
    return (
      <Navigate
        to="/auth/signin"
        state={{ returnTo: location.pathname + location.search }}
        replace
      />
    );
  return (
    <ConnectedProfile
      key={app.session.token + (params.get('course') ?? '')}
      user={app.session.user}
      token={app.session.token}
      onSignOut={app.signOut}
      onCourseRemoved={app.session.removeSelectedCourse}
      initialCourseId={params.get('course') ?? undefined}
    />
  );
}
