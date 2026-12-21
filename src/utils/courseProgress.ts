import type { ApiCourseProgress, ApiWorkout } from '@/types/api';

export function calculateCourseProgress(
  workouts: ApiWorkout[],
  progress: ApiCourseProgress,
): number {
  if (progress.courseCompleted) return 100;
  if (!workouts.length) return 0;
  const completed = workouts.reduce((total, workout) => {
    const saved = progress.workoutsProgress.find(
      (item) => item.workoutId === workout._id,
    );
    if (!saved) return total;
    if (saved.workoutCompleted) return total + 1;
    const target = workout.exercises.reduce(
      (sum, exercise) => sum + Math.max(0, exercise.quantity),
      0,
    );
    if (!target) return total;
    const repetitions = workout.exercises.reduce((sum, exercise, index) => {
      const count = saved.progressData[index] ?? 0;
      return (
        sum +
        (Number.isFinite(count)
          ? Math.min(Math.max(0, count), Math.max(0, exercise.quantity))
          : 0)
      );
    }, 0);
    return total + repetitions / target;
  }, 0);
  return Math.round((completed / workouts.length) * 100);
}
