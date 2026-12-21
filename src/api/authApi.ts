import { request } from './client';

type Credentials = { email: string; password: string };

export const registerUser = (
  credentials: Credentials,
): Promise<{ message: string }> =>
  request('/auth/register', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
export const loginUser = (
  credentials: Credentials,
): Promise<{ token: string }> =>
  request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) });
