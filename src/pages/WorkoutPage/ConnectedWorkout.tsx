import { useEffect, useState } from 'react';
import Button from '@/components/Button/Button';
import Container from '@/components/Container/Container';
import ProfileLoading from '@/components/ProfileLoading/ProfileLoading';
import { ApiError, isSessionError } from '@/api/client';
import { getCourse } from '@/api/profileApi';
import {
  getWorkout,
  getWorkoutProgress,
  saveWorkoutProgress,
} from '@/api/workoutApi';
import type { ApiCourse, ApiWorkout, ApiWorkoutProgress } from '@/types/api';
import type { UserPreview } from '@/types/user';
import WorkoutPage from './WorkoutPage';

type ConnectedWorkoutProps = {
  courseId: string;
  workoutId: string;
  token: string;
  user: UserPreview;
  onSignOut: () => void;
};

export default function ConnectedWorkout({
  courseId,
  workoutId,
  token,
  user,
  onSignOut,
}: ConnectedWorkoutProps) {
  const [data, setData] = useState<{
    course: ApiCourse;
    workout: ApiWorkout;
    progress: ApiWorkoutProgress;
  }>();
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      getCourse(courseId, controller.signal),
      getWorkout(workoutId, token, controller.signal),
      getWorkoutProgress(courseId, workoutId, token, controller.signal),
    ])
      .then(([course, workout, progress]) => {
        if (controller.signal.aborted) return;
        if (!course.workouts.includes(workoutId))
          throw new ApiError(
            'Тренировка не относится к выбранному курсу.',
            404,
          );
        setData({ course, workout, progress });
      })
      .catch((reason: unknown) => {
        if (controller.signal.aborted) return;
        if (isSessionError(reason)) onSignOut();
        else
          setError(
            reason instanceof Error
              ? reason.message
              : 'Не удалось загрузить тренировку.',
          );
      });
    return () => controller.abort();
  }, [courseId, workoutId, token, attempt, onSignOut]);
  if (error && !data)
    return (
      <Container>
        <main>
          <h1>Не удалось открыть тренировку</h1>
          <p role="alert">{error}</p>
          <Button
            onClick={() => {
              setError('');
              setAttempt((value) => value + 1);
            }}
          >
            Повторить
          </Button>
        </main>
      </Container>
    );
  if (!data) return <ProfileLoading heading="Тренировка" />;
  return (
    <WorkoutPage
      key={workoutId}
      workout={data.workout}
      courseTitle={data.course.nameRU}
      workoutNumber={data.course.workouts.indexOf(workoutId) + 1}
      initialProgress={data.progress.progressData}
      initialWorkoutCompleted={data.progress.workoutCompleted}
      user={user}
      onSignOut={onSignOut}
      onSave={async (progressData, signal) => {
        try {
          await saveWorkoutProgress(
            courseId,
            workoutId,
            progressData,
            token,
            signal,
          );
        } catch (reason) {
          if (isSessionError(reason)) onSignOut();
          throw reason;
        }
      }}
    />
  );
}
