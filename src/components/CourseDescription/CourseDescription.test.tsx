import { fireEvent, render, screen } from '@testing-library/react';
import CourseDescription from './CourseDescription';

test('Описание доступно при раскрытии и скрывается при повторном нажатии', () => {
  render(<CourseDescription text="Описание занятий и упражнений" />);
  const trigger = screen.getByRole('button', { name: 'Подробнее о курсе' });
  const content = document.getElementById(
    trigger.getAttribute('aria-controls')!,
  )!;
  expect(trigger).toHaveAttribute('aria-expanded', 'false');
  expect(content).toHaveAttribute('aria-hidden', 'true');
  fireEvent.click(trigger);
  expect(trigger).toHaveAttribute('aria-expanded', 'true');
  expect(content).toHaveAttribute('aria-hidden', 'false');
  expect(content).toHaveTextContent('Описание занятий и упражнений');
  fireEvent.click(trigger);
  expect(trigger).toHaveAttribute('aria-expanded', 'false');
});
