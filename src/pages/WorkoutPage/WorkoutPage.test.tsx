import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import WorkoutPage from './WorkoutPage';
import type { ApiWorkout } from '@/types/api';

const workout: ApiWorkout = {
  _id: 'workout',
  name: 'Урок 1',
  video: 'https://www.youtube.com/embed/gJPs7b8SpVw',
  exercises: [
    { _id: 'e1', name: 'Упражнение 1', quantity: 10 },
    { _id: 'e2', name: 'Упражнение 2', quantity: 20 },
  ],
};
const user = { name: 'Пользователь', email: 'user@example.com' };

function openWorkout(
  onSave: (progress: number[]) => Promise<void>,
  video = workout.video,
) {
  render(
    <MemoryRouter>
      <WorkoutPage
        workout={{ ...workout, video }}
        initialProgress={[2, 7]}
        user={user}
        onSignOut={jest.fn()}
        onSave={onSave}
      />
    </MemoryRouter>,
  );
}

test('Сохраняет весь массив повторений, включая неизменённые упражнения', async () => {
  const onSave = jest.fn().mockResolvedValue(undefined);
  openWorkout(onSave);
  expect(screen.getByTitle('Урок 1')).toHaveAttribute(
    'src',
    'https://www.youtube-nocookie.com/embed/gJPs7b8SpVw',
  );
  fireEvent.change(screen.getByRole('spinbutton', { name: /Упражнение 1/ }), {
    target: { value: '3' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Сохранить прогресс' }));
  await waitFor(() => expect(onSave).toHaveBeenCalledWith([3, 7]));
  expect(await screen.findByRole('status')).toHaveTextContent(
    'Прогресс сохранён',
  );
});

test('Ошибки запроса отображаются, введённые значения остаются', async () => {
  const onSave = jest
    .fn()
    .mockRejectedValue(new Error('Не удалось сохранить прогресс'));
  openWorkout(onSave);
  fireEvent.click(screen.getByRole('button', { name: 'Сохранить прогресс' }));
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Не удалось сохранить прогресс',
  );
  expect(screen.getByRole('spinbutton', { name: /Упражнение 2/ })).toHaveValue(
    7,
  );
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
});

test('Не отправляет повторения сверх цели и не встраивает видео с постороннего сайта', () => {
  const onSave = jest.fn();
  openWorkout(onSave, 'https://example.com/video');
  expect(screen.queryByTitle('Урок 1')).not.toBeInTheDocument();
  const input = screen.getByRole('spinbutton', { name: /Упражнение 1/ });
  fireEvent.change(input, { target: { value: '100' } });
  fireEvent.submit(input.closest('form')!);
  expect(screen.getByRole('alert')).toHaveTextContent(
    'Укажите количество повторений от нуля до цели упражнения.',
  );
  expect(onSave).not.toHaveBeenCalled();
});
