import type { CourseDetails } from '@/types/course';
import { previewCourses } from './courses';

export const courseDetails: CourseDetails[] = previewCourses.map((course) => ({
  ...course,
  ...(course.id === 'yoga'
    ? {
        banner: '/images/course/yoga-banner.jpg',
        fitting: [
          'Давно хотели попробовать йогу, но не решались начать',
          'Хотите укрепить позвоночник, избавиться от болей в спине и суставах',
          'Ищете активность, полезную для тела и души',
        ],
        directions: [
          'Йога для новичков',
          'Классическая йога',
          'Кундалини-йога',
          'Йогатерапия',
          'Хатха-йога',
          'Аштанга-йога',
        ],
      }
    : {}),
}));
