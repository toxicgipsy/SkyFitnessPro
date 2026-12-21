import { getProfile } from './profileApi';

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
const user = { email: 'user@example.com', selectedCourses: ['ab1c3f'] };

test.each([user, { user }])(
  'Нормализует документированный и фактический ответ профиля',
  async (body) => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => body,
    } as Response);
    await expect(getProfile('token')).resolves.toEqual(user);
  },
);

test('Отклоняет неожиданный ответ до попадания в компоненты', async () => {
  fetchMock.mockResolvedValue({
    ok: true,
    status: 201,
    json: async () => ({ user: { email: null, selectedCourses: null } }),
  } as Response);
  await expect(getProfile('token')).rejects.toMatchObject({
    name: 'ApiError',
    message: 'Сервер вернул некорректные данные профиля. Попробуйте ещё раз.',
  });
});
