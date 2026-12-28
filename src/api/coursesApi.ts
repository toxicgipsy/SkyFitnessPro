import { request } from './client';
import type { ApiCourse } from '@/types/api';

export const getCourses = (signal?: AbortSignal): Promise<ApiCourse[]> =>
  request('/courses', { signal });
