import {
  sortCoursesByOrder,
  toCourseDetails,
  toCoursePreview,
} from './coursePresentation';
import { apiCourses } from '@/test/fixtures/apiCourses';

test('Сортировка сохраняет исходный массив и оставляет элементы без order в конце', () => {
  const first = { ...apiCourses[0], order: undefined };
  const second = { ...apiCourses[1], order: undefined };
  const input = [first, apiCourses[2], second, apiCourses[1]];
  expect(sortCoursesByOrder(input)).toEqual([
    apiCourses[1],
    apiCourses[2],
    first,
    second,
  ]);
  expect(input[0]).toBe(first);
  expect(sortCoursesByOrder([])).toEqual([]);
});

test('Сопоставляет обложки по названию и сохраняет описания из API', () => {
  const yoga = apiCourses.find((item) => item.nameRU === 'Йога')!;
  expect(toCourseDetails(yoga)).toMatchObject({
    id: yoga._id,
    description: yoga.description,
    fitting: yoga.fitting,
    directions: yoga.directions,
    banner: '/images/course/yoga-banner.jpg',
    bannerWidth: 792,
  });
  expect(
    toCoursePreview({ ...yoga, nameRU: 'Unknown', nameEN: 'Stretching' }).image,
  ).toBe('/images/courses/stretching.jpg');
});
