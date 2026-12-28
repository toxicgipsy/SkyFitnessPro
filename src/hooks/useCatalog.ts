import { useEffect, useState } from 'react';
import { getCourses } from '@/api/coursesApi';
import { courseDetails } from '@/data/courseDetails';
import {
  sortCoursesByOrder,
  toCourseDetails,
} from '@/utils/coursePresentation';
import type { CourseDetails } from '@/types/course';

export default function useCatalog(isPreview = false) {
  const [courses, setCourses] = useState<CourseDetails[]>(
    isPreview ? courseDetails : [],
  );
  const [isLoading, setIsLoading] = useState(!isPreview);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (isPreview) return;
    const controller = new AbortController();
    getCourses(controller.signal)
      .then((items) => {
        if (controller.signal.aborted) return;
        setCourses(sortCoursesByOrder(items).map(toCourseDetails));
        setIsLoading(false);
      })
      .catch((reason: unknown) => {
        if (!controller.signal.aborted) {
          setError(
            reason instanceof Error
              ? reason.message
              : 'Не удалось загрузить курсы.',
          );
          setIsLoading(false);
        }
      });
    return () => controller.abort();
  }, [isPreview, attempt]);
  const retry = () => {
    setIsLoading(true);
    setError('');
    setAttempt((value) => value + 1);
  };
  return { courses, isLoading, error, retry };
}
