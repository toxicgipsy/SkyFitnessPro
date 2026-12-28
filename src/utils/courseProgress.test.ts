import { calculateCourseProgress } from './courseProgress';
import type { ApiCourseProgress, ApiWorkout } from '@/types/api';

const workouts: ApiWorkout[] = [
  {
    _id: 'a',
    name: 'Первый урок',
    video: '',
    exercises: [{ _id: 'e1', name: 'Упражнение', quantity: 10 }],
  },
  {
    _id: 'b',
    name: 'Второй урок',
    video: '',
    exercises: [{ _id: 'e2', name: 'Упражнение', quantity: 10 }],
  },
];
const progress: ApiCourseProgress = {
  courseId: 'course',
  courseCompleted: false,
  workoutsProgress: [],
};

test('Пустой курс и курс без сохранённых тренировок имеют нулевой прогресс', () => {
  expect(calculateCourseProgress([], progress)).toBe(0);
  expect(calculateCourseProgress(workouts, progress)).toBe(0);
});

test('Частичная тренировка учитывается в общем прогрессе', () => {
  expect(
    calculateCourseProgress(workouts, {
      ...progress,
      workoutsProgress: [
        { workoutId: 'a', workoutCompleted: false, progressData: [5] },
      ],
    }),
  ).toBe(25);
});

test('Серверные признаки завершения дают полный прогресс', () => {
  expect(
    calculateCourseProgress(workouts, { ...progress, courseCompleted: true }),
  ).toBe(100);
  expect(
    calculateCourseProgress(workouts, {
      ...progress,
      workoutsProgress: [
        { workoutId: 'a', workoutCompleted: true, progressData: [] },
      ],
    }),
  ).toBe(50);
});

test.each([
  [-10, 0],
  [100, 50],
  [Number.NaN, 0],
  [Number.POSITIVE_INFINITY, 0],
])('Ограничивает число повторений %s', (count, expected) => {
  expect(
    calculateCourseProgress(workouts, {
      ...progress,
      workoutsProgress: [
        { workoutId: 'a', workoutCompleted: false, progressData: [count] },
      ],
    }),
  ).toBe(expected);
});

test('Нулевые цели и отсутствующие значения не создают NaN', () => {
  const emptyGoal = [
    {
      ...workouts[0],
      exercises: [{ ...workouts[0].exercises[0], quantity: 0 }],
    },
  ];
  expect(
    calculateCourseProgress(emptyGoal, {
      ...progress,
      workoutsProgress: [
        { workoutId: 'a', workoutCompleted: false, progressData: [] },
      ],
    }),
  ).toBe(0);
  expect(
    calculateCourseProgress(workouts, {
      ...progress,
      workoutsProgress: [
        { workoutId: 'a', workoutCompleted: false, progressData: [] },
      ],
    }),
  ).toBe(0);
});

test('Завершённая тренировка без упражнений увеличивает прогресс курса', () => {
  const emptyWorkouts = workouts.map((workout) => ({
    ...workout,
    exercises: [],
  }));
  const saved = { workoutId: 'a', workoutCompleted: true, progressData: [] };
  expect(calculateCourseProgress(emptyWorkouts, progress)).toBe(0);
  expect(
    calculateCourseProgress(emptyWorkouts, {
      ...progress,
      workoutsProgress: [saved],
    }),
  ).toBe(50);
  expect(
    calculateCourseProgress(emptyWorkouts, {
      ...progress,
      workoutsProgress: [saved, { ...saved, workoutId: 'b' }],
    }),
  ).toBe(100);
});
