import { useEffect } from 'react';
import styles from './Notification.module.css';

export type Notice = { id: number; text: string; kind: 'success' | 'error' };
export default function Notification({
  notice,
  onDismiss,
}: {
  notice: Notice;
  onDismiss: () => void;
}) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, notice.kind === 'error' ? 8000 : 4500);
    return () => clearTimeout(timer);
  }, [notice.id, notice.kind, onDismiss]);
  return (
    <div
      className={`${styles.notice} ${styles[notice.kind]}`}
      role={notice.kind === 'error' ? 'alert' : 'status'}
    >
      <span>{notice.text}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Закрыть уведомление"
      >
        ×
      </button>
    </div>
  );
}
