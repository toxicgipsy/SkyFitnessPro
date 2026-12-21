import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { getCourses } from '@/api/coursesApi';
import { getCourse } from '@/api/profileApi';
import { apiCourses } from '@/test/fixtures/apiCourses';
import App from '@/app/App';

jest.mock('@/api/coursesApi');
jest.mock('@/api/profileApi');
beforeEach(() => {
  localStorage.clear();
  jest.mocked(getCourses).mockResolvedValue(apiCourses);
  jest
    .mocked(getCourse)
    .mockResolvedValue(apiCourses.find((item) => item.nameRU === 'Йога')!);
});

test('Приложение открывает главную страницу курсов', async () => {
  render(
    <MemoryRouter>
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
});

test('Карточка открывает описание выбранного курса', async () => {
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  );
  fireEvent.click(await screen.findByRole('link', { name: 'О курсе «Йога»' }));
  expect(
    await screen.findByRole('heading', { level: 1, name: 'Йога' }),
  ).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Направления' })).toBeVisible();
  expect(screen.getByText('Подробнее о курсе')).toBeVisible();
  expect(
    screen.getByRole('button', { name: 'Войдите, чтобы добавить курс' }),
  ).toBeVisible();
});

test('Макет с пользователем показывает меню и кнопку добавления', () => {
  render(
    <MemoryRouter initialEntries={['/courses/yoga?preview=member']}>
      <App />
    </MemoryRouter>,
  );
  const trigger = screen.getByRole('button', {
    name: 'Меню пользователя Сергей',
  });
  fireEvent.click(trigger);
  expect(screen.getByText('sergey.petrov96@mail.ru')).toBeVisible();
  expect(screen.getByRole('button', { name: 'Добавить курс' })).toBeVisible();
  fireEvent.keyDown(document, { key: 'Escape' });
  expect(trigger).toHaveAttribute('aria-expanded', 'false');
  expect(trigger).toHaveFocus();
});

test('Выход с закрытой страницы очищает токен и оставляет пользователя на главной', async () => {
  localStorage.setItem('skyfitnesspro.token', 'token');
  const { getProfile } = await import('@/api/profileApi');
  jest
    .mocked(getProfile)
    .mockResolvedValue({ email: 'user@example.com', selectedCourses: [] });
  render(
    <MemoryRouter initialEntries={['/profile']}>
      <App />
    </MemoryRouter>,
  );
  fireEvent.click(await screen.findByRole('button', { name: 'Выйти' }));
  expect(
    await screen.findByRole('heading', {
      name: 'Начните заниматься спортом и улучшите качество жизни',
    }),
  ).toBeVisible();
  expect(localStorage.getItem('skyfitnesspro.token')).toBeNull();
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});
