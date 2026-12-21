import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import WorkoutPage from './WorkoutPage';
import type { ApiWorkout } from '@/types/api';

const workout: ApiWorkout = {
  _id: 'workout',
  name: 'Урок 1',
  video: 'https://www.youtube.com/embed/gJPs7b8SpVw',
  exercises: [
    { _id: 'e1', name: 'Наклоны вперед', quantity: 10 },
    { _id: 'e2', name: 'Наклоны назад', quantity: 20 },
  ],
};
const user = { name: 'Пользователь', email: 'user@example.com' };
function openWorkout(
  onSave: (progress: number[], signal?: AbortSignal) => Promise<void>,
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
function edit() {
  fireEvent.click(
    screen.getByRole('button', { name: 'Обновить свой прогресс' }),
  );
}

test('Загружает YouTube только после нажатия на обложку', () => {
  openWorkout(jest.fn());
  expect(document.querySelector('iframe')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: /Воспроизвести видео/ }));
  expect(screen.getByTitle('Йога: Урок 1')).toHaveAttribute(
    'src',
    'https://www.youtube-nocookie.com/embed/gJPs7b8SpVw?autoplay=1',
  );
});
test('Сохраняет все упражнения и обновляет проценты после ответа сервера', async () => {
  const onSave = jest.fn().mockResolvedValue(undefined);
  openWorkout(onSave);
  edit();
  fireEvent.change(screen.getByRole('spinbutton', { name: /наклоны вперед/ }), {
    target: { value: '3' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Сохранить' }));
  await waitFor(() =>
    expect(onSave).toHaveBeenCalledWith([3, 7], expect.any(AbortSignal)),
  );
  expect(
    await screen.findByRole('dialog', { name: 'Ваш прогресс засчитан!' }),
  ).toBeVisible();
  expect(screen.getByLabelText('Наклоны вперед 30%')).toHaveAttribute(
    'value',
    '30',
  );
  expect(screen.queryByRole('spinbutton')).not.toBeInTheDocument();
});
test('При ошибке сохраняет поля и не показывает ложный успех', async () => {
  openWorkout(jest.fn().mockRejectedValue(new Error('Сервер недоступен')));
  edit();
  fireEvent.click(screen.getByRole('button', { name: 'Сохранить' }));
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Сервер недоступен',
  );
  expect(screen.getByRole('spinbutton', { name: /наклоны назад/ })).toHaveValue(
    7,
  );
  expect(
    screen.queryByRole('dialog', { name: 'Ваш прогресс засчитан!' }),
  ).not.toBeInTheDocument();
});
test.each(['100', '-1', '1.5', ''])(
  'Отклоняет неверное количество повторений: %s',
  (value) => {
    const onSave = jest.fn();
    openWorkout(onSave, 'https://example.com/video');
    edit();
    expect(document.querySelector('iframe')).toBeNull();
    const input = screen.getByRole('spinbutton', { name: /наклоны вперед/ });
    fireEvent.change(input, { target: { value } });
    fireEvent.submit(input.closest('form')!);
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Укажите целое число от 0 до 10.',
    );
    expect(onSave).not.toHaveBeenCalled();
  },
);
test('Закрытие формы отменяет незавершённый запрос', () => {
  const onSave = jest.fn<Promise<void>, [number[], AbortSignal?]>(
    () => new Promise<void>(() => {}),
  );
  openWorkout(onSave);
  edit();
  fireEvent.click(screen.getByRole('button', { name: 'Сохранить' }));
  const signal = onSave.mock.calls[0][1] as AbortSignal;
  fireEvent(
    screen.getByRole('dialog'),
    new Event('cancel', { cancelable: true }),
  );
  expect(signal.aborted).toBe(true);
});
