import { useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import styles from './Dialog.module.css';

type DialogProps = {
  title: string;
  children: ReactNode;
  onClose: () => void;
  className?: string;
  titleClassName?: string;
  hideTitle?: boolean;
};

export default function Dialog({
  title,
  children,
  onClose,
  className,
  titleClassName,
  hideTitle = false,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const previous = document.activeElement;
    const dialog = ref.current;
    dialog?.showModal();
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      dialog?.close();
      document.body.style.overflow = oldOverflow;
      if (previous instanceof HTMLElement && previous.isConnected)
        previous.focus();
    };
  }, []);
  return createPortal(
    <dialog
      ref={ref}
      className={[styles.dialog, className].filter(Boolean).join(' ')}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (
          event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom
        )
          onClose();
      }}
    >
      <button
        className={styles.close}
        type="button"
        onClick={onClose}
        aria-label="Закрыть окно"
      >
        ×
      </button>
      <h2
        id={titleId}
        className={[
          styles.title,
          hideTitle ? styles.hiddenTitle : '',
          titleClassName,
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {title}
      </h2>
      {children}
    </dialog>,
    document.body,
  );
}
