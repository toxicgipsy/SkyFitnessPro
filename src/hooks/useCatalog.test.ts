import { act, renderHook, waitFor } from '@testing-library/react';
import { getCourses } from '@/api/coursesApi';
import { apiCourses } from '@/test/fixtures/apiCourses';
import useCatalog from './useCatalog';

jest.mock('@/api/coursesApi');

test('Каталог загружается с сервера, сортируется по order и использует реальные ID и метаданные', async () => {
  jest.mocked(getCourses).mockResolvedValue(apiCourses);
  const { result } = renderHook(() => useCatalog());
  expect(result.current.isLoading).toBe(true);
  await waitFor(() => expect(result.current.isLoading).toBe(false));
  expect(result.current.courses.map((item) => item.title)).toEqual([
    'Йога',
    'Стретчинг',
    'Фитнес',
    'Степ-аэробика',
    'Бодифлекс',
  ]);
  expect(result.current.courses[0]).toMatchObject({
    id: 'ab1c3f',
    durationDays: 20,
    dailyMinutes: { from: 10, to: 30 },
    image: '/images/courses/yoga.jpg',
  });
});

test('Ошибка не заменяется макетными данными; повторная загрузка может завершиться успешно', async () => {
  jest
    .mocked(getCourses)
    .mockRejectedValueOnce(new Error('Нет связи с сервером'))
    .mockResolvedValueOnce(apiCourses);
  const { result } = renderHook(() => useCatalog());
  await waitFor(() =>
    expect(result.current.error).toBe('Нет связи с сервером'),
  );
  expect(result.current.courses).toEqual([]);
  act(() => result.current.retry());
  await waitFor(() => expect(result.current.courses).toHaveLength(5));
  expect(result.current.error).toBe('');
});

test('Явный режим просмотра макета не запрашивает API', () => {
  const { result } = renderHook(() => useCatalog(true));
  expect(getCourses).not.toHaveBeenCalled();
  expect(result.current.isLoading).toBe(false);
  expect(result.current.courses[0].id).toBe('yoga');
});
