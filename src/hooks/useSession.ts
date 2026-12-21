import { useCallback, useEffect, useState } from 'react';
import { ApiError } from '@/api/client';
import { getProfile } from '@/api/profileApi';
import type { ApiUser } from '@/types/api';

const tokenKey = 'skyfitnesspro.token';
type Session = {
  status: 'guest' | 'loading' | 'authenticated' | 'error';
  token: string | null;
  user: ApiUser | null;
  error: string;
};

function readSession(): Session {
  let token: string | null = null;
  try {
    token = localStorage.getItem(tokenKey);
  } catch {
    /* Storage can be unavailable in private browsing. */
  }
  return { status: token ? 'loading' : 'guest', token, user: null, error: '' };
}

export default function useSession() {
  const [session, setSession] = useState<Session>(readSession);
  const [attempt, setAttempt] = useState(0);
  const token = session.token;
  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    getProfile(token, controller.signal)
      .then((user) => {
        if (!controller.signal.aborted)
          setSession({ status: 'authenticated', token, user, error: '' });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        if (error instanceof ApiError && error.status === 401) {
          try {
            localStorage.removeItem(tokenKey);
          } catch {
            /* The in-memory session is still cleared. */
          }
          setSession({ status: 'guest', token: null, user: null, error: '' });
        } else
          setSession({
            status: 'error',
            token,
            user: null,
            error:
              error instanceof Error
                ? error.message
                : 'Не удалось загрузить профиль.',
          });
      });
    return () => controller.abort();
  }, [token, attempt]);
  const signOut = useCallback(() => {
    try {
      localStorage.removeItem(tokenKey);
    } catch {
      /* The in-memory session is still cleared. */
    }
    setSession({ status: 'guest', token: null, user: null, error: '' });
  }, []);
  const retry = () => {
    setSession((value) => ({ ...value, status: 'loading', error: '' }));
    setAttempt((value) => value + 1);
  };
  const removeSelectedCourse = useCallback((courseId: string) => {
    setSession((current) => ({
      ...current,
      user: current.user
        ? {
            ...current.user,
            selectedCourses: current.user.selectedCourses.filter(
              (id) => id !== courseId,
            ),
          }
        : null,
    }));
  }, []);
  const signIn = useCallback((nextToken: string) => {
    localStorage.setItem(tokenKey, nextToken);
    setSession({ status: 'loading', token: nextToken, user: null, error: '' });
  }, []);
  return { ...session, signIn, signOut, retry, removeSelectedCourse };
}
