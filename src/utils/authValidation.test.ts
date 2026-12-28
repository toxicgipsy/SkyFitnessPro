import { ApiError } from '@/api/client';
import { getAuthIssue, validateAuth } from './authValidation';

test.each([
  ['', 'Abc1!#', 'Abc1!#', 'email'],
  ['wrong', 'Abc1!#', 'Abc1!#', 'email'],
  ['a@b.ru', '', '', 'password'],
  ['a@b.ru', 'A!#', 'A!#', 'password'],
  ['a@b.ru', 'Abc123', 'Abc123', 'password'],
  ['a@b.ru', 'abc1!#', 'abc1!#', 'password'],
  ['a@b.ru', 'Abc1!#', 'Abc2!#', 'confirmation'],
])(
  'Проверяет регистрацию: %s / поле %s',
  (email, password, confirmation, field) => {
    expect(validateAuth('signup', email, password, confirmation)?.field).toBe(
      field,
    );
  },
);
test('Принимает корректные данные и не применяет новые правила к старому паролю при входе', () => {
  expect(
    validateAuth('signup', ' a@b.ru ', 'Abc1!#', 'Abc1!#'),
  ).toBeUndefined();
  expect(validateAuth('signin', 'a@b.ru', 'old', '')).toBeUndefined();
});
test.each([
  [new ApiError('Неверный пароль', 400), 'password'],
  [new ApiError('Пользователь с таким email не найден', 400), 'email'],
  [new ApiError('Пользователь с таким email уже существует', 400), 'email'],
])('Привязывает известные ошибки к полям', (error, field) =>
  expect(getAuthIssue(error).field).toBe(field),
);
test('Сохраняет сообщение сервера и обрабатывает неизвестное исключение', () => {
  expect(getAuthIssue(new Error('Нет сети')).message).toBe('Нет сети');
  expect(getAuthIssue(null).message).toContain('Не удалось выполнить запрос');
});
