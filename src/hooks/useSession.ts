import { useCallback, useEffect, useState } from 'react';
import { isSessionError } from '@/api/client';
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
    // Если хранилище недоступно, начинаем без сохранённой сессии.
  }
  return { status: token ? 'loading' : 'guest', token, user: null, error: '' };
}

export default function useSession() {
  const [session, setSession] = useState<Session>(readSession);
  const [attempt, setAttempt] = useState(0);
  const token = session.token;
  useEffect(() => {
    if (!token || session.status !== 'loading') return;
    const controller = new AbortController();
    getProfile(token, controller.signal)
      .then((user) => {
        if (!controller.signal.aborted)
          setSession({ status: 'authenticated', token, user, error: '' });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        if (isSessionError(error)) {
          try {
            localStorage.removeItem(tokenKey);
          } catch {
            // Состояние приложения всё равно очищается.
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
  }, [token, attempt, session.status]);
  const signOut = useCallback(() => {
    try {
      localStorage.removeItem(tokenKey);
    } catch {
      // Состояние приложения всё равно очищается.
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
  const signIn = useCallback(
    async (nextToken: string, signal?: AbortSignal) => {
      const user = await getProfile(nextToken, signal);
      if (signal?.aborted)
        throw new DOMException('Запрос отменён', 'AbortError');
      try {
        localStorage.setItem(tokenKey, nextToken);
      } catch {
        throw new Error(
          'Не удалось сохранить вход в браузере. Проверьте настройки хранилища.',
        );
      }
      setSession({
        status: 'authenticated',
        token: nextToken,
        user,
        error: '',
      });
      return user;
    },
    [],
  );
  const addSelectedCourse = useCallback((courseId: string) => {
    setSession((current) =>
      current.user && !current.user.selectedCourses.includes(courseId)
        ? {
            ...current,
            user: {
              ...current.user,
              selectedCourses: [...current.user.selectedCourses, courseId],
            },
          }
        : current,
    );
  }, []);
  return {
    ...session,
    signIn,
    signOut,
    retry,
    removeSelectedCourse,
    addSelectedCourse,
  };
}
