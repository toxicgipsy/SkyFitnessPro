import { apiBaseUrl } from '@/config/environment';

export class ApiError extends Error {
  readonly status: number;
  constructor(message: string, status = 0) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

type RequestOptions = Omit<RequestInit, 'headers' | 'body'> & {
  token?: string;
  body?: string;
  headers?: Record<string, string>;
};

export async function request<T>(
  path: string,
  { token, ...options }: RequestOptions = {},
): Promise<T> {
  if (!apiBaseUrl)
    throw new ApiError('Не удалось подключиться к сервису. Попробуйте позже.');
  const headers = { ...options.headers };
  // API вручную разбирает JSON.parse(req.body), ожидая строковое тело.
  if (options.body) headers['Content-Type'] = 'text/plain;charset=UTF-8';
  if (token) headers.Authorization = `Bearer ${token}`;
  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl}${path}`, { ...options, headers });
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') throw error;
    throw new ApiError(
      'Не удалось связаться с сервером. Проверьте подключение к интернету.',
    );
  }
  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      data &&
      typeof data === 'object' &&
      'message' in data &&
      typeof data.message === 'string'
        ? data.message
        : 'Не удалось выполнить запрос. Попробуйте ещё раз.';
    throw new ApiError(message, response.status);
  }
  return data as T;
}

export function isSessionError(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    (error.status === 401 ||
      (error.status === 400 &&
        error.message.trim().toLowerCase() === 'невалидный токен'))
  );
}
