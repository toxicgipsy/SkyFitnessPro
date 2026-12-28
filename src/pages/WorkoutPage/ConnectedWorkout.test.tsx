import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { getCourse } from '@/api/profileApi';
import {
  getWorkout,
  getWorkoutProgress,
  saveWorkoutProgress,
} from '@/api/workoutApi';
import ConnectedWorkout from './ConnectedWorkout';

jest.mock('@/api/profileApi');
jest.mock('@/api/workoutApi');
const courseId = 'course';
const workoutId = 'workout';
const user = { name: 'Пользователь', email: 'user@example.com' };
beforeEach(() => {
  jest.mocked(getCourse).mockResolvedValue({
    _id: courseId,
    nameRU: 'Фитнес',
    nameEN: 'Fitness',
    description: '',
    fitting: [],
    directions: [],
    workouts: [workoutId],
  });
  jest.mocked(getWorkout).mockResolvedValue({
    _id: workoutId,
    name: 'Тренировка 1',
    video: '',
    exercises: [],
  });
  jest.mocked(getWorkoutProgress).mockResolvedValue({
    workoutId,
    workoutCompleted: false,
    progressData: [],
  });
  jest.mocked(saveWorkoutProgress).mockResolvedValue({ message: 'Сохранено' });
});
function openWorkout() {
  return render(
    <MemoryRouter>
      <ConnectedWorkout
        courseId={courseId}
        workoutId={workoutId}
        token="token"
        user={user}
        onSignOut={jest.fn()}
      />
    </MemoryRouter>,
  );
}

test('Передаёт в API пустой массив и восстанавливает завершённость при повторном открытии', async () => {
  const view = openWorkout();
  fireEvent.click(
    await screen.findByRole('button', { name: 'Отметить как выполненную' }),
  );
  expect(
    await screen.findByRole('dialog', { name: 'Ваш прогресс засчитан!' }),
  ).toBeVisible();
  expect(saveWorkoutProgress).toHaveBeenCalledWith(
    courseId,
    workoutId,
    [],
    'token',
    expect.any(AbortSignal),
  );
  view.unmount();
  jest
    .mocked(getWorkoutProgress)
    .mockResolvedValue({ workoutId, workoutCompleted: true, progressData: [] });
  openWorkout();
  expect(await screen.findByText('Тренировка выполнена.')).toBeVisible();
  expect(
    screen.queryByRole('button', { name: 'Отметить как выполненную' }),
  ).not.toBeInTheDocument();
  expect(saveWorkoutProgress).toHaveBeenCalledTimes(1);
});
