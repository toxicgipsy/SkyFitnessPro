import { useState } from 'react';
import Button from '@/components/Button/Button';
import Dialog from '@/components/Dialog/Dialog';
import WorkoutPicker from '@/components/WorkoutPicker/WorkoutPicker';
import {
  profilePreviewCourses,
  profilePreviewUser,
} from '@/data/profilePreview';
import { previewWorkouts } from '@/data/workoutPreview';
import ProfilePage from './ProfilePage';

export default function ProfilePreview({
  onSignOut,
}: {
  onSignOut: () => void;
}) {
  const [courses, setCourses] = useState(profilePreviewCourses);
  const [resetId, setResetId] = useState<string>();
  const [activeId, setActiveId] = useState<string>();
  return (
    <>
      <ProfilePage
        user={profilePreviewUser}
        courses={courses}
        onSignOut={onSignOut}
        onRemoveCourse={(id) =>
          setCourses((items) => items.filter((item) => item.course.id !== id))
        }
        onOpenCourse={setActiveId}
        onStartWorkout={(id) => {
          if (courses.find((item) => item.course.id === id)?.progress === 100)
            setResetId(id);
          else setActiveId(id);
        }}
      />
      {activeId && (
        <WorkoutPicker
          courseId={activeId}
          workouts={previewWorkouts}
          completedWorkoutIds={
            activeId === 'yoga' ? ['preview-1', 'preview-2'] : []
          }
          isPreview
          onClose={() => setActiveId(undefined)}
        />
      )}
      {resetId && (
        <Dialog
          title="Начать курс заново?"
          onClose={() => setResetId(undefined)}
        >
          <p>Прогресс курса будет сброшен.</p>
          <Button
            onClick={() => {
              setCourses((items) =>
                items.map((item) =>
                  item.course.id === resetId ? { ...item, progress: 0 } : item,
                ),
              );
              setActiveId(resetId);
              setResetId(undefined);
            }}
          >
            Начать заново
          </Button>
        </Dialog>
      )}
    </>
  );
}
