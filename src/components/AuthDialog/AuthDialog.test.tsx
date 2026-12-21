import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { useState } from 'react';
import { loginUser, registerUser } from '@/api/authApi';
import { ApiError } from '@/api/client';
import type { AuthMode } from '@/utils/authValidation';
import AuthDialog from './AuthDialog';

jest.mock('@/api/authApi');
const credentials = { email: 'user@example.com', password: 'Abc123!#' };
function open(
  initial: AuthMode = 'signin',
  onSignIn = jest.fn().mockResolvedValue(undefined),
) {
  function Wrapper() {
    const [mode, setMode] = useState(initial);
    return (
      <AuthDialog
        mode={mode}
        onModeChange={setMode}
        onClose={jest.fn()}
        onSignIn={onSignIn}
      />
    );
  }
  render(
    <MemoryRouter>
      <Wrapper />
    </MemoryRouter>,
  );
  fireEvent.change(screen.getByLabelText('Электронная почта'), {
    target: { value: credentials.email },
  });
  fireEvent.change(screen.getByLabelText('Пароль'), {
    target: { value: credentials.password },
  });
  return onSignIn;
}
function confirm(value = credentials.password) {
  fireEvent.change(screen.getByLabelText('Повторите пароль'), {
    target: { value },
  });
}

test('Вход передаёт полученный токен обработчику сессии', async () => {
  jest.mocked(loginUser).mockResolvedValue({ token: 'token' });
  const onSignIn = open();
  fireEvent.click(screen.getByRole('button', { name: 'Войти' }));
  await waitFor(() =>
    expect(onSignIn).toHaveBeenCalledWith('token', expect.any(AbortSignal)),
  );
  expect(loginUser).toHaveBeenCalledWith(credentials, expect.any(AbortSignal));
});
test('Регистрация возвращает к входу и сохраняет только адрес почты', async () => {
  jest.mocked(registerUser).mockResolvedValue({ message: 'Создан' });
  open('signup');
  confirm();
  fireEvent.click(screen.getByRole('button', { name: 'Зарегистрироваться' }));
  expect(await screen.findByRole('status')).toHaveTextContent('Аккаунт создан');
  expect(screen.getByLabelText('Электронная почта')).toHaveValue(
    credentials.email,
  );
  expect(screen.getByLabelText('Пароль')).toHaveValue('');
  expect(screen.queryByLabelText('Повторите пароль')).not.toBeInTheDocument();
  expect(loginUser).not.toHaveBeenCalled();
});
test('Проверяет повтор пароля до отправки запроса', () => {
  open('signup');
  confirm('Different!#');
  fireEvent.click(screen.getByRole('button', { name: 'Зарегистрироваться' }));
  expect(screen.getByRole('alert')).toHaveTextContent('Пароли не совпадают');
  expect(screen.getByLabelText('Повторите пароль')).toHaveAttribute(
    'aria-invalid',
    'true',
  );
  expect(registerUser).not.toHaveBeenCalled();
});
test('Показывает ошибку занятой почты и выделяет соответствующее поле', async () => {
  jest
    .mocked(registerUser)
    .mockRejectedValue(
      new ApiError('Пользователь с таким email уже существует', 400),
    );
  open('signup');
  confirm();
  fireEvent.click(screen.getByRole('button', { name: 'Зарегистрироваться' }));
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Данная почта уже используется',
  );
  expect(screen.getByLabelText('Электронная почта')).toHaveAttribute(
    'aria-invalid',
    'true',
  );
});
test('Неверный пароль не приводит к успешному входу', async () => {
  jest
    .mocked(loginUser)
    .mockRejectedValue(new ApiError('Неверный пароль', 400));
  const onSignIn = open();
  fireEvent.click(screen.getByRole('button', { name: 'Войти' }));
  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Пароль введен неверно',
  );
  expect(onSignIn).not.toHaveBeenCalled();
});
