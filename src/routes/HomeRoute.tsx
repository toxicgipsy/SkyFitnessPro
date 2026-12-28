import useApp from '@/hooks/useApp';
import ConnectedHome from '@/pages/HomePage/ConnectedHome';
import { profilePreviewUser } from '@/data/profilePreview';
import { useNavigate } from 'react-router';

export default function HomeRoute() {
  const app = useApp();
  const navigate = useNavigate();
  return (
    <ConnectedHome
      key={app.isPreview ? 'preview' : 'live'}
      isPreview={app.isPreview}
      user={app.isMemberPreview ? profilePreviewUser : app.user}
      onSignIn={() => app.openAuth()}
      onSignOut={app.signOut}
      onProfile={() =>
        navigate(`/profile${app.isMemberPreview ? '?preview=member' : ''}`)
      }
      onAddCourse={(id) => {
        void app.requestCourseAdd(id);
      }}
      selectedCourseIds={
        app.isMemberPreview
          ? ['yoga', 'stretching', 'fitness']
          : app.session.user?.selectedCourses
      }
      addingCourseId={app.addingCourseId}
      sessionLoading={app.session.status === 'loading'}
    />
  );
}
