import { useEffect, useState } from 'react';
import Button from '@/components/Button/Button';
import Container from '@/components/Container/Container';
import ProfileLoading from '@/components/ProfileLoading/ProfileLoading';
import { request, ApiError } from '@/api/client';
import type { ApiWorkout, ApiWorkoutProgress } from '@/types/api';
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
    workout: ApiWorkout;
    progress: ApiWorkoutProgress;
  }>();
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      request<ApiWorkout>(`/workouts/${encodeURIComponent(workoutId)}`, {
        token,
        signal: controller.signal,
      }),
      request<ApiWorkoutProgress>(
        `/users/me/progress?courseId=${encodeURIComponent(courseId)}&workoutId=${encodeURIComponent(workoutId)}`,
        { token, signal: controller.signal },
      ),
    ])
      .then(([workout, progress]) => {
        if (!controller.signal.aborted) setData({ workout, progress });
      })
      .catch((reason: unknown) => {
        if (controller.signal.aborted) return;
        if (reason instanceof ApiError && reason.status === 401) onSignOut();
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
      workout={data.workout}
      initialProgress={data.progress.progressData}
      user={user}
      onSignOut={onSignOut}
      onSave={async (progressData) => {
        try {
          await request(
            `/courses/${encodeURIComponent(courseId)}/workouts/${encodeURIComponent(workoutId)}`,
            { method: 'PATCH', token, body: JSON.stringify({ progressData }) },
          );
        } catch (reason) {
          if (reason instanceof ApiError && reason.status === 401) onSignOut();
          throw reason;
        }
      }}
    />
  );
}
