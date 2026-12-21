import { act, renderHook, waitFor } from '@testing-library/react';
import { getProfile } from '@/api/profileApi';
import { ApiError } from '@/api/client';
import useSession from './useSession';

jest.mock('@/api/profileApi');
beforeEach(() => localStorage.clear());

test('Восстанавливает пользователя по сохранённому токену и очищает сессию при выходе', async () => {
  localStorage.setItem('skyfitnesspro.token', 'token');
  jest.mocked(getProfile).mockResolvedValue({
    email: 'user@example.com',
    selectedCourses: ['yoga'],
  });
  const { result } = renderHook(() => useSession());
  await waitFor(() => expect(result.current.status).toBe('authenticated'));
  expect(result.current.user?.email).toBe('user@example.com');
  act(() => result.current.removeSelectedCourse('yoga'));
  expect(result.current.user?.selectedCourses).toEqual([]);
  act(() => result.current.signOut());
  expect(localStorage.getItem('skyfitnesspro.token')).toBeNull();
  expect(result.current.status).toBe('guest');
  expect(result.current.user).toBeNull();
});

test('Просроченный токен удаляется, ошибка сервера допускает повторную загрузку', async () => {
  localStorage.setItem('skyfitnesspro.token', 'token');
  jest
    .mocked(getProfile)
    .mockRejectedValueOnce(new ApiError('Сервер недоступен', 503))
    .mockRejectedValueOnce(new ApiError('Сессия истекла', 401));
  const { result } = renderHook(() => useSession());
  await waitFor(() => expect(result.current.status).toBe('error'));
  expect(localStorage.getItem('skyfitnesspro.token')).toBe('token');
  act(() => result.current.retry());
  await waitFor(() => expect(result.current.status).toBe('guest'));
  expect(localStorage.getItem('skyfitnesspro.token')).toBeNull();
});

test('Неверный токен с фактическим статусом API 400 тоже очищает сессию', async () => {
  localStorage.setItem('skyfitnesspro.token', 'invalid-token');
  jest
    .mocked(getProfile)
    .mockRejectedValue(new ApiError('Невалидный токен', 400));
  const { result } = renderHook(() => useSession());
  await waitFor(() => expect(result.current.status).toBe('guest'));
  expect(localStorage.getItem('skyfitnesspro.token')).toBeNull();
});

test('Вход проверяет профиль до сохранения сессии, не запрашивает его повторно и не дублирует курс', async () => {
  jest
    .mocked(getProfile)
    .mockResolvedValue({ email: 'user@example.com', selectedCourses: [] });
  const { result } = renderHook(() => useSession());
  await act(async () => {
    await result.current.signIn('new-token');
  });
  expect(result.current.status).toBe('authenticated');
  expect(localStorage.getItem('skyfitnesspro.token')).toBe('new-token');
  expect(getProfile).toHaveBeenCalledTimes(1);
  act(() => {
    result.current.addSelectedCourse('yoga');
    result.current.addSelectedCourse('yoga');
  });
  expect(result.current.user?.selectedCourses).toEqual(['yoga']);
});
test('Отменённый вход не записывает токен', async () => {
  jest
    .mocked(getProfile)
    .mockResolvedValue({ email: 'user@example.com', selectedCourses: [] });
  const controller = new AbortController();
  controller.abort();
  const { result } = renderHook(() => useSession());
  await expect(
    result.current.signIn('token', controller.signal),
  ).rejects.toMatchObject({ name: 'AbortError' });
  expect(localStorage.getItem('skyfitnesspro.token')).toBeNull();
  expect(result.current.status).toBe('guest');
});
