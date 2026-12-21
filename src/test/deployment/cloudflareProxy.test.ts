/** @jest-environment node */
import { onRequest } from '../../../functions/api/fitness/[[path]]';

const originalFetch = globalThis.fetch;
const fetchMock = jest.fn<ReturnType<typeof fetch>, Parameters<typeof fetch>>();
beforeEach(() => {
  globalThis.fetch = fetchMock;
  fetchMock.mockReset();
});
afterAll(() => {
  globalThis.fetch = originalFetch;
});

test('Отправляет путь и параметры на фиксированный API без переноса адреса клиента', async () => {
  fetchMock.mockResolvedValue(Response.json({ courseId: 'yoga' }));
  const response = await onRequest({
    request: new Request(
      'https://fitness.pages.dev/api/fitness/users/me/progress?courseId=yoga',
    ),
  });
  const [url, options] = fetchMock.mock.calls[0];
  expect(String(url)).toBe(
    'https://webdev-hw-api.herokuapp.com/api/fitness/users/me/progress?courseId=yoga',
  );
  expect(options?.method).toBe('GET');
  expect(options?.body).toBeUndefined();
  expect(await response.json()).toEqual({ courseId: 'yoga' });
  expect(response.headers.get('Cache-Control')).toBe('no-store');
});
test.each(['POST', 'PATCH'])(
  'Передаёт тело %s, формат JSON-строки и токен',
  async (method) => {
    fetchMock.mockResolvedValue(Response.json({ message: 'Сохранено' }));
    const body = JSON.stringify({ progressData: [10, 20] });
    await onRequest({
      request: new Request(
        'https://fitness.pages.dev/api/fitness/courses/yoga/workouts/lesson',
        {
          method,
          body,
          headers: {
            Authorization: 'Bearer token',
            'Content-Type': 'text/plain;charset=UTF-8',
            Cookie: 'private=value',
          },
        },
      ),
    });
    const options = fetchMock.mock.calls[0][1]!;
    expect(new TextDecoder().decode(options.body as ArrayBuffer)).toBe(body);
    const headers = options.headers as Headers;
    expect(headers.get('Authorization')).toBe('Bearer token');
    expect(headers.get('Content-Type')).toBe('text/plain;charset=UTF-8');
    expect(headers.get('Cookie')).toBeNull();
    expect(options.redirect).toBe('manual');
  },
);
test('Сохраняет статус и сообщение ошибки API', async () => {
  fetchMock.mockResolvedValue(
    Response.json({ message: 'Неверный пароль' }, { status: 400 }),
  );
  const response = await onRequest({
    request: new Request('https://fitness.pages.dev/api/fitness/auth/login'),
  });
  expect(response.status).toBe(400);
  expect(await response.json()).toEqual({ message: 'Неверный пароль' });
});
test('Не сохраняет cookie внешнего сервера в браузере приложения', async () => {
  fetchMock.mockResolvedValue(
    Response.json({}, { headers: { 'Set-Cookie': 'foreign=value' } }),
  );
  const response = await onRequest({
    request: new Request('https://fitness.pages.dev/api/fitness/courses'),
  });
  expect(response.headers.get('Set-Cookie')).toBeNull();
});
test('Возвращает понятное сообщение при сетевом сбое', async () => {
  fetchMock.mockRejectedValue(new TypeError('Connection failed'));
  const response = await onRequest({
    request: new Request('https://fitness.pages.dev/api/fitness/courses'),
  });
  expect(response.status).toBe(502);
  expect(await response.json()).toHaveProperty(
    'message',
    'Не удалось связаться с сервером. Попробуйте ещё раз.',
  );
});

test.each([301, 302, 303, 307, 308])(
  'Не передаёт запрос и токен по внешнему перенаправлению %s',
  async (status) => {
    fetchMock.mockResolvedValue(
      new Response(null, {
        status,
        headers: { Location: 'https://other.example' },
      }),
    );
    const response = await onRequest({
      request: new Request('https://fitness.pages.dev/api/fitness/users/me', {
        headers: { Authorization: 'Bearer token' },
      }),
    });
    expect(response.status).toBe(502);
    expect(response.headers.get('Location')).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  },
);
