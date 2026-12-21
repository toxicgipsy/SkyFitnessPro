import { useEffect, useId, useRef, useState } from 'react';
import Brand from '@/components/Brand/Brand';
import Button from '@/components/Button/Button';
import Dialog from '@/components/Dialog/Dialog';
import FormField from '@/components/FormField/FormField';
import { loginUser, registerUser } from '@/api/authApi';
import {
  getAuthIssue,
  validateAuth,
  type AuthIssue,
  type AuthMode,
} from '@/utils/authValidation';
import styles from './AuthDialog.module.css';

type AuthDialogProps = {
  mode: AuthMode;
  onModeChange: (mode: AuthMode) => void;
  onClose: () => void;
  onSignIn: (token: string, signal: AbortSignal) => Promise<unknown>;
};

export default function AuthDialog({
  mode,
  onModeChange,
  onClose,
  onSignIn,
}: AuthDialogProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [issue, setIssue] = useState<AuthIssue>();
  const [notice, setNotice] = useState('');
  const [isPending, setIsPending] = useState(false);
  const request = useRef<AbortController | null>(null);
  const errorId = useId();
  const isSignup = mode === 'signup';
  useEffect(() => () => request.current?.abort(), []);
  const switchMode = () => {
    request.current?.abort();
    request.current = null;
    setIsPending(false);
    setIssue(undefined);
    setNotice('');
    setPassword('');
    setConfirmation('');
    onModeChange(isSignup ? 'signin' : 'signup');
  };
  return (
    <Dialog
      title={isSignup ? 'Регистрация' : 'Вход в аккаунт'}
      hideTitle
      className={styles.dialog}
      onClose={onClose}
    >
      <div className={styles.brand}>
        <Brand />
      </div>
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          if (isPending) return;
          const validation = validateAuth(mode, email, password, confirmation);
          setIssue(validation);
          setNotice('');
          if (validation) return;
          const controller = new AbortController();
          request.current = controller;
          setIsPending(true);
          void (async () => {
            try {
              const credentials = {
                email: email.trim().toLowerCase(),
                password,
              };
              if (isSignup) {
                await registerUser(credentials, controller.signal);
                if (controller.signal.aborted) return;
                setPassword('');
                setConfirmation('');
                setNotice('Аккаунт создан. Войдите с вашей почтой и паролем.');
                onModeChange('signin');
              } else {
                const result = await loginUser(credentials, controller.signal);
                if (!result.token || typeof result.token !== 'string')
                  throw new Error(
                    'Не удалось подтвердить вход. Попробуйте ещё раз.',
                  );
                await onSignIn(result.token, controller.signal);
              }
            } catch (error) {
              if (!controller.signal.aborted) setIssue(getAuthIssue(error));
            } finally {
              if (!controller.signal.aborted) {
                setIsPending(false);
                request.current = null;
              }
            }
          })();
        }}
      >
        <div className={styles.fields}>
          <FormField
            label="Электронная почта"
            type="email"
            inputMode="email"
            placeholder="Эл. почта"
            autoComplete={isSignup ? 'email' : 'username'}
            autoCapitalize="none"
            spellCheck={false}
            value={email}
            disabled={isPending}
            onChange={(event) => {
              setEmail(event.target.value);
              setIssue(undefined);
            }}
            invalid={issue?.field === 'email'}
            errorId={errorId}
            required
          />
          <FormField
            label="Пароль"
            type="password"
            placeholder="Пароль"
            autoComplete={isSignup ? 'new-password' : 'current-password'}
            value={password}
            disabled={isPending}
            onChange={(event) => {
              setPassword(event.target.value);
              setIssue(undefined);
            }}
            invalid={issue?.field === 'password'}
            errorId={errorId}
            required
          />
          {isSignup && (
            <FormField
              label="Повторите пароль"
              type="password"
              placeholder="Повторите пароль"
              autoComplete="new-password"
              value={confirmation}
              disabled={isPending}
              onChange={(event) => {
                setConfirmation(event.target.value);
                setIssue(undefined);
              }}
              invalid={issue?.field === 'confirmation'}
              errorId={errorId}
              required
            />
          )}
        </div>
        {issue && (
          <p id={errorId} role="alert" className={styles.error}>
            {issue.message}
          </p>
        )}
        {notice && (
          <p role="status" className={styles.notice}>
            {notice}
          </p>
        )}
        <div className={styles.actions}>
          <Button type="submit" disabled={isPending}>
            {isPending
              ? isSignup
                ? 'Регистрируем…'
                : 'Входим…'
              : isSignup
                ? 'Зарегистрироваться'
                : 'Войти'}
          </Button>
          <Button variant="outline" disabled={isPending} onClick={switchMode}>
            {isSignup ? 'Войти' : 'Зарегистрироваться'}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
