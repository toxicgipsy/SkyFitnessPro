import { courseDetails } from '@/data/courseDetails';
import type { CourseDetails } from '@/types/course';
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

export function sortCoursesByOrder(courses: ApiCourse[]): ApiCourse[] {
  return [...courses].sort(
    (left, right) =>
      (left.order ?? Number.MAX_SAFE_INTEGER) -
      (right.order ?? Number.MAX_SAFE_INTEGER),
  );
}

export function toCourseDetails(course: ApiCourse): CourseDetails {
  const preview = toCoursePreview(course);
  const appearance = courseDetails.find((item) => item.image === preview.image);
  return {
    ...appearance,
    ...preview,
    description: course.description,
    fitting: course.fitting,
    directions: course.directions,
  };
}
