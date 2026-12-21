import { useState } from 'react';
import Button from '@/components/Button/Button';
import Dialog from '@/components/Dialog/Dialog';
import ProfileLoading from '@/components/ProfileLoading/ProfileLoading';
import WorkoutPicker from '@/components/WorkoutPicker/WorkoutPicker';
import useMyCourses from '@/hooks/useMyCourses';
import type { ApiUser } from '@/types/api';
import ProfilePage from './ProfilePage';

type ConnectedProfileProps = {
  user: ApiUser;
  token: string;
  onSignOut: () => void;
  initialCourseId?: string;
  onCourseRemoved?: (courseId: string) => void;
};

export default function ConnectedProfile({
  user,
  token,
  onSignOut,
  onCourseRemoved,
  initialCourseId,
}: ConnectedProfileProps) {
  const { courses, isLoading, error, pendingCourseId, retry, updateCourse } =
    useMyCourses(user.selectedCourses, token, onSignOut);
  const [activeId, setActiveId] = useState<string | undefined>(initialCourseId);
  const [resetId, setResetId] = useState<string>();
  const active = courses.find((item) => item.course.id === activeId);
  const profile = { name: user.email.split('@')[0], email: user.email };
  if (isLoading) return <ProfileLoading />;
  return (
    <>
      <ProfilePage
        user={profile}
        courses={courses}
        error={error}
        onRetry={retry}
        pendingCourseId={pendingCourseId}
        onSignOut={onSignOut}
        onRemoveCourse={(id) => {
          void updateCourse(id, 'remove').then((success) => {
            if (success) onCourseRemoved?.(id);
          });
        }}
        onOpenCourse={setActiveId}
        onStartWorkout={(id) => {
          if (courses.find((item) => item.course.id === id)?.progress === 100)
            setResetId(id);
          else setActiveId(id);
        }}
      />
      {active && (
        <WorkoutPicker
          courseId={active.course.id}
          workouts={active.workouts}
          courseTitle={active.course.title}
          completedWorkoutIds={active.completedWorkoutIds}
          onClose={() => setActiveId(undefined)}
        />
      )}
      {resetId && (
        <Dialog
          title="Начать курс заново?"
          onClose={() => {
            if (!pendingCourseId) setResetId(undefined);
          }}
        >
          <p>Прогресс курса будет сброшен.</p>
          {error && <p role="alert">{error}</p>}
          <Button
            disabled={Boolean(pendingCourseId)}
            onClick={() => {
              void (async () => {
                if (await updateCourse(resetId, 'reset')) {
                  setActiveId(resetId);
                  setResetId(undefined);
                }
              })();
            }}
          >
            Начать заново
          </Button>
        </Dialog>
      )}
    </>
  );
}
