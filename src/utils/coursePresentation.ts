import { previewCourses } from '@/data/courses';
import type { ApiCourse } from '@/types/api';
import type { CoursePreview } from '@/types/course';

export function toCoursePreview(course: ApiCourse): CoursePreview {
  const appearance = previewCourses.find(
    (item) =>
      item.title.toLocaleLowerCase('ru') ===
        course.nameRU.toLocaleLowerCase('ru') ||
      item.id.replaceAll('-', '') ===
        course.nameEN.toLowerCase().replaceAll(/[-_ ]/g, ''),
  );
  return {
    id: course._id,
    title: course.nameRU,
    image: appearance?.image ?? '/icons/profile.svg',
    accentColor: appearance?.accentColor ?? '#bcec30',
    durationDays: course.durationInDays ?? 25,
    dailyMinutes: course.dailyDurationInMinutes ?? { from: 20, to: 50 },
  };
}
