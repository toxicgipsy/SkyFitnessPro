import { ApiError, request, isSessionError } from './client';

const originalFetch = globalThis.fetch;
const fetchMock = jest.fn<ReturnType<typeof fetch>, Parameters<typeof fetch>>();
beforeEach(() => {
  Object.defineProperty(globalThis, 'fetch', {
    value: fetchMock,
    writable: true,
    configurable: true,
  });
  fetchMock.mockReset();
});
afterAll(() => {
  Object.defineProperty(globalThis, 'fetch', {
    value: originalFetch,
    writable: true,
    configurable: true,
  });
});
function response(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  } as Response;
}

test('Передаёт токен и JSON-тело запроса', async () => {
  fetchMock.mockResolvedValue(response({ message: 'Удалено' }));
  await expect(
    request('/users/me/courses', {
      token: 'token',
      method: 'POST',
      body: JSON.stringify({ courseId: 'yoga' }),
    }),
  ).resolves.toEqual({ message: 'Удалено' });
  expect(fetchMock).toHaveBeenCalledWith(
    'https://fitness.example/api/fitness/users/me/courses',
    expect.objectContaining({
      method: 'POST',
      headers: {
        Authorization: 'Bearer token',
        'Content-Type': 'text/plain;charset=UTF-8',
      },
      body: '{"courseId":"yoga"}',
    }),
  );
});

test('Возвращает сообщение и статус ошибки API', async () => {
  fetchMock.mockResolvedValue(response({ message: 'Сессия истекла' }, 401));
  await expect(request('/users/me')).rejects.toMatchObject({
    name: 'ApiError',
    status: 401,
    message: 'Сессия истекла',
  });
});

test('Обрабатывает сетевой сбой и сохраняет отмену запроса', async () => {
  fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
  await expect(request('/users/me')).rejects.toBeInstanceOf(ApiError);
  const abort = new DOMException('Отменён', 'AbortError');
  fetchMock.mockRejectedValueOnce(abort);
  await expect(request('/users/me')).rejects.toBe(abort);
});

test('Нечитаемый ответ сервера превращает в понятную ошибку', async () => {
  fetchMock.mockResolvedValue({
    ok: false,
    status: 503,
    json: async () => {
      throw new SyntaxError();
    },
  } as unknown as Response);
  await expect(request('/users/me')).rejects.toMatchObject({
    status: 503,
    message: 'Не удалось выполнить запрос. Попробуйте ещё раз.',
  });
});

test.each([
  [new ApiError('Отсутствует Authorization токен', 401), true],
  [new ApiError('Невалидный токен', 400), true],
  [new ApiError('ID курса должен быть указан', 400), false],
  [new ApiError('Курс недоступен', 403), false],
  [new ApiError('Невалидный токен', 500), false],
  [new Error('Невалидный токен'), false],
])('Распознаёт только фактические ошибки сессии: %s', (error, expected) => {
  expect(isSessionError(error)).toBe(expected);
});
