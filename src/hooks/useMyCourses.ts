import { useEffect, useRef, useState } from 'react';
import { isSessionError } from '@/api/client';
import {
  getCourse,
  getCourseProgress,
  getCourseWorkouts,
  removeCourse,
  resetCourse,
} from '@/api/profileApi';
import { orderWorkouts } from '@/utils/workout';
import { calculateCourseProgress } from '@/utils/courseProgress';
import { toCoursePreview } from '@/utils/coursePresentation';
import type { ApiWorkout } from '@/types/api';
import type { EnrolledCourse } from '@/types/course';

export type LoadedCourse = EnrolledCourse & {
  workouts: ApiWorkout[];
  completedWorkoutIds: string[];
};

export default function useMyCourses(
  ids: string[],
  token: string,
  onSessionExpired: () => void,
) {
  const [courses, setCourses] = useState<LoadedCourse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [pendingCourseId, setPendingCourseId] = useState<string>();
  const [attempt, setAttempt] = useState(0);
  const idsKey = JSON.stringify(ids);
  const mutation = useRef<AbortController | null>(null);
  const expire = useRef(onSessionExpired);
  useEffect(() => {
    expire.current = onSessionExpired;
  });
  useEffect(() => {
    const controller = new AbortController();
    const selectedIds: string[] = JSON.parse(idsKey);
    Promise.all(
      selectedIds.map(async (id) => {
        const [course, workouts, progress] = await Promise.all([
          getCourse(id, controller.signal),
          getCourseWorkouts(id, token, controller.signal),
          getCourseProgress(id, token, controller.signal),
        ]);
        return {
          course: toCoursePreview(course),
          workouts: orderWorkouts(workouts, course.workouts),
          completedWorkoutIds: progress.courseCompleted
            ? workouts.map((item) => item._id)
            : progress.workoutsProgress
                .filter((item) => item.workoutCompleted)
                .map((item) => item.workoutId),
          progress: calculateCourseProgress(workouts, progress),
        };
      }),
    )
      .then((items) => {
        if (!controller.signal.aborted) {
          setCourses(items);
          setIsLoading(false);
        }
      })
      .catch((reason: unknown) => {
        if (controller.signal.aborted) return;
        if (isSessionError(reason)) expire.current();
        else {
          setError(
            reason instanceof Error
              ? reason.message
              : 'Не удалось загрузить курсы.',
          );
          setIsLoading(false);
        }
      });
    return () => controller.abort();
  }, [idsKey, token, attempt]);
  useEffect(() => () => mutation.current?.abort(), []);

  const updateCourse = async (id: string, action: 'remove' | 'reset') => {
    if (mutation.current) return false;
    const controller = new AbortController();
    mutation.current = controller;
    setPendingCourseId(id);
    setError('');
    try {
      if (action === 'remove') await removeCourse(id, token, controller.signal);
      else await resetCourse(id, token, controller.signal);
      if (controller.signal.aborted) return false;
      setCourses((items) =>
        action === 'remove'
          ? items.filter((item) => item.course.id !== id)
          : items.map((item) =>
              item.course.id === id
                ? { ...item, progress: 0, completedWorkoutIds: [] }
                : item,
            ),
      );
      return true;
    } catch (reason) {
      if (!controller.signal.aborted) {
        if (isSessionError(reason)) expire.current();
        else
          setError(
            reason instanceof Error
              ? reason.message
              : 'Не удалось сохранить изменения.',
          );
      }
      return false;
    } finally {
      if (!controller.signal.aborted) setPendingCourseId(undefined);
      mutation.current = null;
    }
  };
  const retry = () => {
    setIsLoading(true);
    setError('');
    setAttempt((value) => value + 1);
  };
  return { courses, isLoading, error, pendingCourseId, retry, updateCourse };
}
