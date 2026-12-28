import { useEffect, useState } from 'react';
import { getCourses } from '@/api/coursesApi';
import { getCourse } from '@/api/profileApi';
import { ApiError } from '@/api/client';
import { courseDetails } from '@/data/courseDetails';
import { toCourseDetails } from '@/utils/coursePresentation';
import type { CourseDetails } from '@/types/course';

export default function useCourseDetails(
  courseId: string | undefined,
  isPreview: boolean,
) {
  const fixture = courseDetails.find((item) => item.id === courseId);
  const [course, setCourse] = useState<CourseDetails | undefined>(
    isPreview ? fixture : undefined,
  );
  const [error, setError] = useState('');
  const [isNotFound, setIsNotFound] = useState(isPreview && !fixture);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (isPreview || !courseId) return;
    const controller = new AbortController();
    const load = async () => {
      if (!fixture) return getCourse(courseId, controller.signal);
      const catalog = await getCourses(controller.signal);
      const found = catalog.find((item) => item.nameRU === fixture.title);
      if (!found) throw new ApiError('Курс не найден', 404);
      return getCourse(found._id, controller.signal);
    };
    load()
      .then((data) => {
        if (!controller.signal.aborted) setCourse(toCourseDetails(data));
      })
      .catch((reason: unknown) => {
        if (controller.signal.aborted) return;
        if (reason instanceof ApiError && reason.status === 404)
          setIsNotFound(true);
        else
          setError(
            reason instanceof Error
              ? reason.message
              : 'Не удалось загрузить курс.',
          );
      });
    return () => controller.abort();
  }, [courseId, fixture, isPreview, attempt]);
  const retry = () => {
    setError('');
    setAttempt((value) => value + 1);
  };
  return { course, error, isNotFound, retry };
}
