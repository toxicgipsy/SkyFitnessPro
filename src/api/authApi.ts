import { request } from './client';

type Credentials = { email: string; password: string };

export const registerUser = (
  credentials: Credentials,
  signal?: AbortSignal,
): Promise<{ message: string }> =>
  request('/auth/register', {
    method: 'POST',
    signal,
    body: JSON.stringify(credentials),
  });
export const loginUser = (
  credentials: Credentials,
  signal?: AbortSignal,
): Promise<{ token: string }> =>
  request('/auth/login', {
    method: 'POST',
    signal,
    body: JSON.stringify(credentials),
  });
