import { fireEvent, render, screen } from '@testing-library/react';
import Dialog from './Dialog';

function open() {
  const onClose = jest.fn();
  render(
    <Dialog title="Проверка окна" onClose={onClose}>
      <p>Содержимое окна</p>
      <input aria-label="Данные" />
    </Dialog>,
  );
  const dialog = screen.getByRole('dialog');
  jest.spyOn(dialog, 'getBoundingClientRect').mockReturnValue({
    left: 100,
    right: 400,
    top: 100,
    bottom: 400,
    width: 300,
    height: 300,
    x: 100,
    y: 100,
    toJSON: () => ({}),
  });
  return { onClose, dialog };
}
test('Окно без крестика закрывается по клику за его границами', () => {
  const { onClose, dialog } = open();
  expect(
    screen.queryByRole('button', { name: 'Закрыть окно' }),
  ).not.toBeInTheDocument();
  fireEvent.click(dialog, { clientX: 50, clientY: 200 });
  expect(onClose).toHaveBeenCalledTimes(1);
});
test('Клики по содержимому и отступам внутри окна не закрывают форму', () => {
  const { onClose, dialog } = open();
  fireEvent.click(screen.getByLabelText('Данные'));
  fireEvent.click(dialog, { clientX: 120, clientY: 120 });
  expect(onClose).not.toHaveBeenCalled();
});
test('Escape закрывает окно через нативное событие cancel', () => {
  const { onClose, dialog } = open();
  fireEvent(dialog, new Event('cancel', { cancelable: true }));
  expect(onClose).toHaveBeenCalledTimes(1);
});
