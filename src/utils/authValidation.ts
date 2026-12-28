import { ApiError } from '@/api/client';

export type AuthMode = 'signin' | 'signup';
export type AuthField = 'email' | 'password' | 'confirmation';
export type AuthIssue = { field?: AuthField; message: string };

export function validateAuth(
  mode: AuthMode,
  email: string,
  password: string,
  confirmation: string,
): AuthIssue | undefined {
  if (!/^\S+@\S+\.\S+$/.test(email.trim()))
    return { field: 'email', message: 'Введите корректную электронную почту.' };
  if (!password) return { field: 'password', message: 'Введите пароль.' };
  if (mode === 'signup') {
    if (password.length < 6)
      return {
        field: 'password',
        message: 'Пароль должен содержать не менее 6 символов.',
      };
    if ((password.match(/[^A-Za-z0-9]/g) ?? []).length < 2)
      return {
        field: 'password',
        message: 'Добавьте в пароль не менее двух специальных символов.',
      };
    if (!/[A-Z]/.test(password))
      return {
        field: 'password',
        message: 'Добавьте в пароль хотя бы одну заглавную латинскую букву.',
      };
    if (password !== confirmation)
      return { field: 'confirmation', message: 'Пароли не совпадают.' };
  }
}

export function getAuthIssue(error: unknown): AuthIssue {
  if (!(error instanceof Error))
    return { message: 'Не удалось выполнить запрос. Попробуйте ещё раз.' };
  if (error instanceof ApiError) {
    if (/email.*уже|почт.*уже|уже существует/i.test(error.message))
      return {
        field: 'email',
        message: 'Данная почта уже используется. Попробуйте войти.',
      };
    if (/неверный пароль|неверн.*парол/i.test(error.message))
      return {
        field: 'password',
        message: 'Пароль введен неверно, попробуйте еще раз.',
      };
    if (/email.*не найден|пользователь.*не найден/i.test(error.message))
      return {
        field: 'email',
        message:
          'Пользователь с такой почтой не найден. Проверьте почту или зарегистрируйтесь.',
      };
  }
  return { message: error.message };
}
