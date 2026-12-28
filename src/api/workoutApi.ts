import { request } from './client';
import type { ApiWorkout, ApiWorkoutProgress } from '@/types/api';

export const getWorkout = (
  id: string,
  token: string,
  signal?: AbortSignal,
): Promise<ApiWorkout> =>
  request(`/workouts/${encodeURIComponent(id)}`, { token, signal });
export const getWorkoutProgress = async (
  courseId: string,
  workoutId: string,
  token: string,
  signal?: AbortSignal,
): Promise<ApiWorkoutProgress> => {
  const data = await request<Partial<ApiWorkoutProgress>>(
    `/users/me/progress?courseId=${encodeURIComponent(courseId)}&workoutId=${encodeURIComponent(workoutId)}`,
    { token, signal },
  );
  return {
    workoutId: data.workoutId ?? workoutId,
    workoutCompleted: data.workoutCompleted ?? false,
    progressData: data.progressData ?? [],
  };
};
export const saveWorkoutProgress = (
  courseId: string,
  workoutId: string,
  progressData: number[],
  token: string,
  signal?: AbortSignal,
): Promise<{ message: string }> =>
  request(
    `/courses/${encodeURIComponent(courseId)}/workouts/${encodeURIComponent(workoutId)}`,
    { method: 'PATCH', token, signal, body: JSON.stringify({ progressData }) },
  );
