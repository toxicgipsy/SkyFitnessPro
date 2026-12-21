import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import App from '@/app/App';

test('Приложение открывает главную страницу курсов', () => {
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
});

test('Карточка открывает описание выбранного курса', () => {
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  );
  fireEvent.click(screen.getByRole('link', { name: 'О курсе «Йога»' }));
  expect(
    screen.getByRole('heading', { level: 1, name: 'Йога' }),
  ).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Направления' })).toBeVisible();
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
