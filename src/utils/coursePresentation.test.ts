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
  ).toBe('/images/courses/stretching.png');
});

test('Не теряет новый курс, для которого ещё нет оформления и метаданных', () => {
  const course = {
    ...apiCourses[0],
    _id: 'new',
    nameRU: 'Новый курс',
    nameEN: 'New',
    durationInDays: undefined,
    dailyDurationInMinutes: undefined,
  };
  expect(toCoursePreview(course)).toMatchObject({
    id: 'new',
    title: 'Новый курс',
    image: '/icons/profile.svg',
    durationDays: 25,
    dailyMinutes: { from: 20, to: 50 },
  });
  expect(toCourseDetails(course).description).toBe(course.description);
});
