import { Navigate, useLocation, useParams } from 'react-router';
import useApp from '@/hooks/useApp';
import ProfileLoading from '@/components/ProfileLoading/ProfileLoading';
import WorkoutPage from '@/pages/WorkoutPage/WorkoutPage';
import ConnectedWorkout from '@/pages/WorkoutPage/ConnectedWorkout';
import { profilePreviewUser } from '@/data/profilePreview';
import { previewWorkouts } from '@/data/workoutPreview';

export default function WorkoutRoute() {
  const app = useApp();
  const { courseId, workoutId } = useParams();
  const location = useLocation();
  if (app.isSigningOut) return <Navigate to="/" replace />;
  if (app.isMemberPreview) {
    const index = Math.max(
      0,
      previewWorkouts.findIndex((item) => item._id === workoutId),
    );
    const workout = previewWorkouts[index];
    return (
      <WorkoutPage
        workout={workout}
        courseTitle="Йога"
        workoutNumber={index + 1}
        initialProgress={workout.exercises.map(() => 20)}
        user={profilePreviewUser}
        isPreview
        onSignOut={app.signOut}
        onSave={async () => {}}
      />
    );
  }
  if (app.session.status === 'loading')
    return <ProfileLoading heading="Тренировка" />;
  if (!app.user || !app.session.token)
    return (
      <Navigate
        to="/auth/signin"
        state={{ returnTo: location.pathname }}
        replace
      />
    );
  if (
    !courseId ||
    !workoutId ||
    !app.session.user?.selectedCourses.includes(courseId)
  )
    return <Navigate to="/profile" replace />;
  return (
    <ConnectedWorkout
      key={location.pathname}
      courseId={courseId}
      workoutId={workoutId}
      token={app.session.token}
      user={app.user}
      onSignOut={app.signOut}
    />
  );
}
