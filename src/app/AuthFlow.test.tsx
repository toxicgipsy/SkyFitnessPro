import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import App from './App';
import { loginUser } from '@/api/authApi';
import { getCourses } from '@/api/coursesApi';
import {
  getProfile,
  addCourse,
  getCourse,
  getCourseWorkouts,
  getCourseProgress,
} from '@/api/profileApi';
import { apiCourses } from '@/test/fixtures/apiCourses';
import { ApiError } from '@/api/client';

jest.mock('@/api/authApi');
jest.mock('@/api/coursesApi');
jest.mock('@/api/profileApi');
const yoga = apiCourses.find((c) => c.nameRU === 'Йога')!;
beforeEach(() => {
  localStorage.clear();
  jest.mocked(getCourses).mockResolvedValue(apiCourses);
  jest.mocked(loginUser).mockResolvedValue({ token: 'token' });
  jest
    .mocked(getProfile)
    .mockResolvedValue({ email: 'user@example.com', selectedCourses: [] });
  jest.mocked(addCourse).mockResolvedValue({ message: 'Добавлен' });
  jest.mocked(getCourse).mockResolvedValue(yoga);
  jest.mocked(getCourseWorkouts).mockResolvedValue([]);
  jest.mocked(getCourseProgress).mockResolvedValue({
    courseId: yoga._id,
    courseCompleted: false,
    workoutsProgress: [],
  });
});
function signIn() {
  fireEvent.change(screen.getByLabelText('Электронная почта'), {
    target: { value: 'user@example.com' },
  });
  fireEvent.change(screen.getByLabelText('Пароль'), {
    target: { value: 'password' },
  });
  fireEvent.click(
    screen.getByRole('dialog').querySelector('button[type=submit]')!,
  );
}
test('Добавление гостем открывает вход, затем продолжает действие с настоящим токеном', async () => {
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  );
  fireEvent.click(
    await screen.findByRole('button', { name: 'Добавить курс «Йога»' }),
  );
  expect(addCourse).not.toHaveBeenCalled();
  signIn();
  expect(
    await screen.findByRole('heading', { level: 1, name: 'Профиль' }),
  ).toBeVisible();
  expect(addCourse).toHaveBeenCalledWith(
    yoga._id,
    'token',
    expect.any(AbortSignal),
  );
  expect(localStorage.getItem('skyfitnesspro.token')).toBe('token');
  expect(
    await screen.findByRole('button', { name: 'Удалить курс «Йога»' }),
  ).toBeVisible();
});
test('Закрытие входа отменяет намерение добавить курс', async () => {
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  );
  fireEvent.click(
    await screen.findByRole('button', { name: 'Добавить курс «Йога»' }),
  );
  fireEvent(
    screen.getByRole('dialog'),
    new Event('cancel', { cancelable: true }),
  );
  fireEvent.click(screen.getByRole('button', { name: 'Войти' }));
  signIn();
  await waitFor(() =>
    expect(localStorage.getItem('skyfitnesspro.token')).toBe('token'),
  );
  expect(addCourse).not.toHaveBeenCalled();
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});
test('Ошибка добавления видна, карточка не становится приобретённой', async () => {
  localStorage.setItem('skyfitnesspro.token', 'token');
  jest
    .mocked(addCourse)
    .mockRejectedValue(new ApiError('Курс временно недоступен', 503));
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  );
  await waitFor(() =>
    expect(
      screen.getByRole('button', { name: 'Добавить курс «Йога»' }),
    ).toBeEnabled(),
  );
  fireEvent.click(screen.getByRole('button', { name: 'Добавить курс «Йога»' }));
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Курс временно недоступен',
  );
  expect(
    screen.getByRole('button', { name: 'Добавить курс «Йога»' }),
  ).toBeEnabled();
});
test('Прямой переход в профиль предлагает вход и возвращает в профиль после авторизации', async () => {
  render(
    <MemoryRouter initialEntries={['/profile']}>
      <App />
    </MemoryRouter>,
  );
  signIn();
  expect(
    await screen.findByRole('heading', { level: 1, name: 'Профиль' }),
  ).toBeVisible();
  expect(await screen.findByText('У вас пока нет курсов')).toBeVisible();
  expect(addCourse).not.toHaveBeenCalled();
});
