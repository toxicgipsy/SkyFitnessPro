import { render, screen } from '@testing-library/react';
import App from '@/app/App';

test('Приложение отображает название проекта', () => {
  render(<App />);

  expect(screen.getByRole('heading', { name: 'SkyFitnessPro' })).toBeVisible();
});
