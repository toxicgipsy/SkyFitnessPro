import { request, ApiError } from './client';
import type {
  ApiCourse,
  ApiCourseProgress,
  ApiUser,
  ApiWorkout,
} from '@/types/api';

export const getProfile = async (
  token: string,
  signal?: AbortSignal,
): Promise<ApiUser> => {
  const response = await request<unknown>('/users/me', { token, signal });
  const user =
    response && typeof response === 'object' && 'user' in response
      ? response.user
      : response;
  if (
    !user ||
    typeof user !== 'object' ||
    !('email' in user) ||
    typeof user.email !== 'string' ||
    !('selectedCourses' in user) ||
    !Array.isArray(user.selectedCourses) ||
    !user.selectedCourses.every(
      (id: unknown): id is string => typeof id === 'string',
    )
  ) {
    throw new ApiError(
      'Сервер вернул некорректные данные профиля. Попробуйте ещё раз.',
    );
  }
  return { email: user.email, selectedCourses: user.selectedCourses };
};
export const getCourse = (
  id: string,
  signal?: AbortSignal,
): Promise<ApiCourse> =>
  request(`/courses/${encodeURIComponent(id)}`, { signal });
export const getCourseWorkouts = (
  id: string,
  token: string,
  signal?: AbortSignal,
): Promise<ApiWorkout[]> =>
  request(`/courses/${encodeURIComponent(id)}/workouts`, { token, signal });
export const getCourseProgress = async (
  id: string,
  token: string,
  signal?: AbortSignal,
): Promise<ApiCourseProgress> => {
  const data = await request<Partial<ApiCourseProgress>>(
    `/users/me/progress?courseId=${encodeURIComponent(id)}`,
    { token, signal },
  );
  return {
    courseId: data.courseId ?? id,
    courseCompleted: data.courseCompleted ?? false,
    workoutsProgress: (data.workoutsProgress ?? []).map((item) => ({
      ...item,
      workoutCompleted: item.workoutCompleted ?? false,
      progressData: item.progressData ?? [],
    })),
  };
};
export const addCourse = (
  id: string,
  token: string,
  signal?: AbortSignal,
): Promise<{ message: string }> =>
  request('/users/me/courses', {
    method: 'POST',
    token,
    signal,
    body: JSON.stringify({ courseId: id }),
  });
export const removeCourse = (
  id: string,
  token: string,
  signal?: AbortSignal,
): Promise<{ message: string }> =>
  request(`/users/me/courses/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    token,
    signal,
  });
export const resetCourse = (
  id: string,
  token: string,
  signal?: AbortSignal,
): Promise<{ message: string }> =>
  request(`/courses/${encodeURIComponent(id)}/reset`, {
    method: 'PATCH',
    token,
    signal,
  });
