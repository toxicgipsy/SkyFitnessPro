import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { addCourse } from '@/api/profileApi';
import { getCourses } from '@/api/coursesApi';
import { ApiError, isSessionError } from '@/api/client';
import { previewCourses } from '@/data/courses';
import { canPreviewLayouts } from '@/config/environment';
import type useSession from '@/hooks/useSession';
import type { AppIntent } from '@/types/app';
import type { ApiUser } from '@/types/api';
import type { AuthMode } from '@/utils/authValidation';
import type { Notice } from '@/components/Notification/Notification';

function safeReturnPath(state: unknown): string | undefined {
  if (
    !state ||
    typeof state !== 'object' ||
    !('returnTo' in state) ||
    typeof state.returnTo !== 'string'
  )
    return;
  const path = state.returnTo;
  if (
    path === '/profile' ||
    path.startsWith('/profile?') ||
    path.startsWith('/courses/')
  )
    return path;
}

export default function useApplication(session: ReturnType<typeof useSession>) {
  const location = useLocation();
  const navigate = useNavigate();
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [logoutLocation, setLogoutLocation] = useState<string>();
  const isSigningOut = logoutLocation === location.key;
  const [dialogMode, setDialogMode] = useState<AuthMode | null>(null);
  const [addingCourseId, setAddingCourseId] = useState<string>();
  const [notice, setNotice] = useState<Notice>();
  const intent = useRef<AppIntent | undefined>(undefined);
  const mutation = useRef<AbortController | null>(null);
  const noticeSequence = useRef(0);
  const { signOut: clearSession, addSelectedCourse } = session;
  const pathMode: AuthMode | undefined =
    location.pathname === '/auth/signin'
      ? 'signin'
      : location.pathname === '/auth/signup'
        ? 'signup'
        : undefined;
  const previewMode = canPreviewLayouts
    ? new URLSearchParams(location.search).get('preview')
    : null;
  const isMemberPreview = previewMode === 'member';
  const isPreview = isMemberPreview || previewMode === 'guest';
  const notify = useCallback(
    (text: string, kind: Notice['kind'] = 'success') => {
      setNotice({ id: ++noticeSequence.current, text, kind });
    },
    [],
  );
  const dismissNotice = useCallback(() => setNotice(undefined), []);
  const signOut = useCallback(() => {
    setLogoutLocation(location.key);
    mutation.current?.abort();
    mutation.current = null;
    setAddingCourseId(undefined);
    intent.current = undefined;
    setDialogMode(null);
    dismissNotice();
    clearSession();
    navigate('/');
  }, [clearSession, dismissNotice, navigate, location.key]);
  const openAuth = useCallback(
    (mode: AuthMode = 'signin', after?: AppIntent) => {
      intent.current = after;
      setDialogMode(mode);
    },
    [],
  );
  const closeAuth = () => {
    setDialogMode(null);
    intent.current = undefined;
    if (pathMode) navigate('/', { replace: true });
  };
  const changeAuthMode = (mode: AuthMode) => {
    if (pathMode)
      navigate(`/auth/${mode}`, { replace: true, state: location.state });
    else setDialogMode(mode);
  };
  useEffect(() => () => mutation.current?.abort(), []);

  const performAdd = useCallback(
    async (
      reference: string,
      token: string,
      user: ApiUser,
    ): Promise<string | undefined> => {
      if (mutation.current) return;
      const controller = new AbortController();
      mutation.current = controller;
      setAddingCourseId(reference);
      try {
        let courseId = reference;
        const fixture = previewCourses.find((item) => item.id === reference);
        if (fixture) {
          const catalog = await getCourses(controller.signal);
          const found = catalog.find((item) => item.nameRU === fixture.title);
          if (!found) throw new ApiError('Курс не найден', 404);
          courseId = found._id;
        }
        if (!user.selectedCourses.includes(courseId))
          await addCourse(courseId, token, controller.signal);
        if (controller.signal.aborted) return;
        addSelectedCourse(courseId);
        notify('Курс добавлен в профиль');
        return courseId;
      } catch (error) {
        if (controller.signal.aborted) return;
        if (isSessionError(error)) {
          signOut();
          openAuth('signin', { type: 'add-course', courseId: reference });
          notify('Войдите в аккаунт ещё раз.', 'error');
        } else
          notify(
            error instanceof Error
              ? error.message
              : 'Не удалось добавить курс.',
            'error',
          );
      } finally {
        if (mutation.current === controller) {
          setAddingCourseId(undefined);
          mutation.current = null;
        }
      }
    },
    [addSelectedCourse, notify, openAuth, signOut],
  );

  const requestCourseAdd = async (id: string) => {
    if (isMemberPreview) {
      navigate('/profile?preview=member');
      return;
    }
    if (!session.token || !session.user) {
      openAuth('signin', { type: 'add-course', courseId: id });
      return;
    }
    await performAdd(id, session.token, session.user);
  };
  const onAuthenticated = async (token: string, signal: AbortSignal) => {
    setIsAuthenticating(true);
    try {
      const user = await session.signIn(token, signal);
      const after = intent.current;
      intent.current = undefined;
      setDialogMode(null);
      const returnPath =
        after?.type === 'navigate'
          ? after.path
          : safeReturnPath(location.state);
      if (after?.type === 'add-course') {
        const id = await performAdd(after.courseId, token, user);
        if (id) navigate('/profile');
        else if (pathMode || isPreview) navigate('/');
      } else if (returnPath) navigate(returnPath, { replace: true });
      else if (pathMode || isPreview) navigate('/', { replace: true });
    } finally {
      setIsAuthenticating(false);
    }
  };
  const user = session.user
    ? { name: session.user.email.split('@')[0], email: session.user.email }
    : undefined;
  return {
    session,
    user,
    isAuthenticating,
    isSigningOut,
    isPreview,
    isMemberPreview,
    authMode: pathMode ?? dialogMode,
    openAuth,
    closeAuth,
    changeAuthMode,
    onAuthenticated,
    signOut,
    requestCourseAdd,
    addingCourseId,
    notice,
    notify,
    dismissNotice,
  };
}
