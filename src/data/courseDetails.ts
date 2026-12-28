import type { CourseDetails } from '@/types/course';
import { previewCourses } from './courses';

export const courseDetails: CourseDetails[] = previewCourses.map((course) => ({
  ...course,
  banner: `/images/course/${course.id}-banner.jpg`,
  bannerColor: (
    {
      yoga: '#ffc700',
      stretching: '#2491d2',
      fitness: '#f7a012',
      'step-aerobics': '#ff7e66',
      bodyflex: '#7d458c',
    } as Record<string, string>
  )[course.id],
  bannerWidth: (
    {
      yoga: 792,
      stretching: 360,
      fitness: 830,
      'step-aerobics': 531,
      bodyflex: 668,
    } as Record<string, number>
  )[course.id],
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
