import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { ApiError } from '@/api/client';
import {
  getCourse,
  getCourseProgress,
  getCourseWorkouts,
  removeCourse,
  resetCourse,
} from '@/api/profileApi';
import ConnectedProfile from './ConnectedProfile';

jest.mock('@/api/profileApi');
const user = { email: 'user@example.com', selectedCourses: ['course-id'] };

beforeEach(() => {
  jest.mocked(getCourse).mockResolvedValue({
    _id: 'course-id',
    nameRU: 'Йога',
    nameEN: 'Yoga',
    description: '',
    directions: [],
    fitting: [],
    workouts: ['workout-id'],
  });
  jest.mocked(getCourseWorkouts).mockResolvedValue([
    {
      _id: 'workout-id',
      name: 'Урок 1',
      video: '',
      exercises: [{ _id: 'exercise-id', name: 'Упражнение', quantity: 10 }],
    },
  ]);
  jest.mocked(getCourseProgress).mockResolvedValue({
    courseId: 'course-id',
    courseCompleted: false,
    workoutsProgress: [
      { workoutId: 'workout-id', workoutCompleted: false, progressData: [5] },
    ],
  });
  jest.mocked(removeCourse).mockResolvedValue({ message: 'Удалено' });
  jest.mocked(resetCourse).mockResolvedValue({ message: 'Сброшено' });
});

test('Получает прогресс с сервера и удаляет курс после успешного запроса', async () => {
  const onCourseRemoved = jest.fn();
  render(
    <MemoryRouter>
      <ConnectedProfile
        user={user}
        token="token"
        onSignOut={jest.fn()}
        onCourseRemoved={onCourseRemoved}
      />
    </MemoryRouter>,
  );
  expect(await screen.findByLabelText('Прогресс 50%')).toHaveAttribute(
    'value',
    '50',
  );
  fireEvent.click(screen.getByRole('button', { name: 'Удалить курс «Йога»' }));
  await waitFor(() =>
    expect(removeCourse).toHaveBeenCalledWith(
      'course-id',
      'token',
      expect.any(AbortSignal),
    ),
  );
  expect(await screen.findByText('У вас пока нет курсов')).toBeVisible();
  expect(onCourseRemoved).toHaveBeenCalledWith('course-id');
});

test('Ошибка удаления сохраняет карточку и показывает сообщение', async () => {
  jest
    .mocked(removeCourse)
    .mockRejectedValue(new ApiError('Попробуйте удалить курс позже', 503));
  render(
    <MemoryRouter>
      <ConnectedProfile user={user} token="token" onSignOut={jest.fn()} />
    </MemoryRouter>,
  );
  fireEvent.click(
    await screen.findByRole('button', { name: 'Удалить курс «Йога»' }),
  );
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Попробуйте удалить курс позже',
  );
  expect(screen.getByRole('heading', { name: 'Йога' })).toBeVisible();
});

test('Подтверждение начала заново сбрасывает прогресс на сервере', async () => {
  jest.mocked(getCourseProgress).mockResolvedValue({
    courseId: 'course-id',
    courseCompleted: true,
    workoutsProgress: [],
  });
  render(
    <MemoryRouter>
      <ConnectedProfile user={user} token="token" onSignOut={jest.fn()} />
    </MemoryRouter>,
  );
  fireEvent.click(await screen.findByRole('button', { name: 'Начать заново' }));
  expect(resetCourse).not.toHaveBeenCalled();
  fireEvent.click(
    within(
      screen.getByRole('dialog', { name: 'Начать курс заново?' }),
    ).getByRole('button', { name: 'Начать заново' }),
  );
  await waitFor(() =>
    expect(resetCourse).toHaveBeenCalledWith(
      'course-id',
      'token',
      expect.any(AbortSignal),
    ),
  );
  expect(
    await screen.findByRole('dialog', { name: 'Выберите тренировку' }),
  ).toBeVisible();
  expect(screen.getByLabelText('Прогресс 0%')).toHaveAttribute('value', '0');
});
