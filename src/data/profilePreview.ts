import { previewCourses } from './courses';
import type { EnrolledCourse } from '@/types/course';
import type { UserPreview } from '@/types/user';

export const profilePreviewUser: UserPreview = {
  name: 'Сергей',
  email: 'sergey.petrov96@mail.ru',
};
export const profilePreviewCourses: EnrolledCourse[] = previewCourses
  .slice(0, 3)
  .map((course, index) => ({ course, progress: [40, 0, 100][index] }));
