import type { CoursePreview } from '@/types/course';

export const previewCourses: CoursePreview[] = [
  {
    id: 'yoga',
    title: 'Йога',
    image: '/images/courses/yoga.png',
    durationDays: 25,
    dailyMinutes: { from: 20, to: 50 },
    accentColor: '#ffc700',
  },
  {
    id: 'stretching',
    title: 'Стретчинг',
    image: '/images/courses/stretching.png',
    durationDays: 25,
    dailyMinutes: { from: 20, to: 50 },
    accentColor: '#2495d0',
  },
  {
    id: 'fitness',
    title: 'Фитнес',
    image: '/images/courses/fitness.png',
    durationDays: 25,
    dailyMinutes: { from: 20, to: 50 },
    accentColor: '#ffa000',
  },
  {
    id: 'step-aerobics',
    title: 'Степ-аэробика',
    image: '/images/courses/step-aerobics.png',
    durationDays: 25,
    dailyMinutes: { from: 20, to: 50 },
    accentColor: '#ff7c69',
  },
  {
    id: 'bodyflex',
    title: 'Бодифлекс',
    image: '/images/courses/bodyflex.png',
    durationDays: 25,
    dailyMinutes: { from: 20, to: 50 },
    accentColor: '#82458c',
  },
];
