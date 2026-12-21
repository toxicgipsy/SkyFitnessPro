import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { getCourses } from '@/api/coursesApi';
import { apiCourses } from '@/test/fixtures/apiCourses';
import App from '@/app/App';

jest.mock('@/api/coursesApi');
beforeEach(() => {
  localStorage.clear();
  jest.mocked(getCourses).mockResolvedValue(apiCourses);
});

function openProfile() {
  render(
    <MemoryRouter initialEntries={['/profile?preview=member']}>
      <App />
    </MemoryRouter>,
  );
}

test('Показывает данные профиля и три состояния прогресса', () => {
  openProfile();
  expect(
    screen.getByRole('heading', { level: 1, name: 'Профиль' }),
  ).toBeVisible();
  expect(screen.getByText('Логин: sergey.petrov96')).toBeVisible();
  expect(screen.getByLabelText('Прогресс 40%')).toHaveAttribute('value', '40');
  expect(screen.getByLabelText('Прогресс 0%')).toHaveAttribute('value', '0');
  expect(screen.getByLabelText('Прогресс 100%')).toHaveAttribute(
    'value',
    '100',
  );
  for (const name of ['Продолжить', 'Начать тренировки', 'Начать заново'])
    expect(screen.getByRole('button', { name })).toBeEnabled();
});

test('Удаление последнего курса показывает пустой список', () => {
  openProfile();
  for (const title of ['Йога', 'Стретчинг', 'Фитнес'])
    fireEvent.click(
      screen.getByRole('button', { name: `Удалить курс «${title}»` }),
    );
  expect(screen.queryAllByRole('article')).toHaveLength(0);
  expect(screen.getByText('У вас пока нет курсов')).toBeVisible();
  expect(screen.getByRole('link', { name: 'Выбрать курс' })).toHaveAttribute(
    'href',
    '/',
  );
});

test('Продолжение открывает список тренировок', () => {
  openProfile();
  fireEvent.click(screen.getByRole('button', { name: 'Продолжить' }));
  const dialog = screen.getByRole('dialog', { name: 'Выберите тренировку' });
  expect(
    within(dialog).getByRole('radio', { name: /Асаны стоя/ }),
  ).toBeChecked();
  expect(within(dialog).getAllByRole('radio')).toHaveLength(5);
  expect(within(dialog).getByRole('button', { name: 'Начать' })).toBeEnabled();
  fireEvent.click(within(dialog).getByRole('button', { name: 'Закрыть окно' }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

test('Начало заново требует подтверждения и сбрасывает прогресс', () => {
  openProfile();
  fireEvent.click(screen.getByRole('button', { name: 'Начать заново' }));
  const dialog = screen.getByRole('dialog', { name: 'Начать курс заново?' });
  expect(screen.getByLabelText('Прогресс 100%')).toBeInTheDocument();
  fireEvent.click(
    within(dialog).getByRole('button', { name: 'Начать заново' }),
  );
  expect(screen.queryByLabelText('Прогресс 100%')).not.toBeInTheDocument();
  expect(screen.getAllByLabelText('Прогресс 0%')).toHaveLength(2);
  expect(
    screen.getByRole('dialog', { name: 'Выберите тренировку' }),
  ).toBeVisible();
});

test('Гость не получает доступ к настоящему профилю', async () => {
  render(
    <MemoryRouter initialEntries={['/profile']}>
      <App />
    </MemoryRouter>,
  );
  expect(
    screen.getByRole('heading', {
      level: 1,
      name: 'Начните заниматься спортом и улучшите качество жизни',
    }),
  ).toBeVisible();
  expect(
    await screen.findByRole('link', { name: 'О курсе «Йога»' }),
  ).toBeVisible();
  expect(screen.queryByText('Логин: sergey.petrov96')).not.toBeInTheDocument();
});
