import { request } from './client';
import type {
  ApiCourse,
  ApiCourseProgress,
  ApiUser,
  ApiWorkout,
} from '@/types/api';

export const getProfile = (
  token: string,
  signal?: AbortSignal,
): Promise<ApiUser> => request('/users/me', { token, signal });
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
export const getCourseProgress = (
  id: string,
  token: string,
  signal?: AbortSignal,
): Promise<ApiCourseProgress> =>
  request(`/users/me/progress?courseId=${encodeURIComponent(id)}`, {
    token,
    signal,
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
