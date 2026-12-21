import {
  exercisePercentage,
  getExerciseName,
  getYouTubeId,
  orderWorkouts,
} from './workout';
import type { ApiWorkout } from '@/types/api';
const id = 'gJPs7b8SpVw';
test.each([
  `https://youtube.com/watch?v=${id}`,
  `https://www.youtube.com/embed/${id}`,
  `https://youtu.be/${id}`,
  `https://www.youtube-nocookie.com/embed/${id}`,
])('Читает идентификатор видео %s', (url) =>
  expect(getYouTubeId(url)).toBe(id),
);
test.each([
  'javascript:alert(1)',
  'http://youtube.com/watch?v=' + id,
  'https://example.com/watch?v=' + id,
  'https://youtube.com.evil.test/embed/' + id,
  'broken',
  'https://youtube.com/watch?v=short',
])('Отклоняет неподходящее видео %s', (url) =>
  expect(getYouTubeId(url)).toBeUndefined(),
);
test.each([
  [20, 50, 40],
  [-10, 50, 0],
  [100, 50, 100],
  [1, 3, 33],
  [0, 0, 0],
  [NaN, 50, 0],
  [5, Infinity, 0],
])('Считает процент %s / %s', (done, total, expected) =>
  expect(exercisePercentage(done, total)).toBe(expected),
);
test('Убирает служебное число повторений из названия', () => {
  expect(getExerciseName('Наклоны вперед (50 повторений)')).toBe(
    'Наклоны вперед',
  );
  expect(getExerciseName(' Поднятие ног ')).toBe('Поднятие ног');
});
test('Восстанавливает порядок курса, пропускает отсутствующие занятия и не мутирует ответ', () => {
  const first: ApiWorkout = {
    _id: '1',
    name: 'First',
    video: '',
    exercises: [],
  };
  const second = { ...first, _id: '2' };
  const source = [second, first];
  expect(orderWorkouts(source, ['1', 'missing', '2'])).toEqual([first, second]);
  expect(source).toEqual([second, first]);
  expect(orderWorkouts([], ['1'])).toEqual([]);
});
