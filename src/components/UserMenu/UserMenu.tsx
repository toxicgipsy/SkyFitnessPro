import { useEffect, useRef, useState } from 'react';
import Button from '@/components/Button/Button';
import type { UserPreview } from '@/types/user';
import styles from './UserMenu.module.css';

type UserMenuProps = {
  user: UserPreview;
  onProfile?: () => void;
  onSignOut?: () => void;
};

export default function UserMenu({
  user,
  onProfile,
  onSignOut,
}: UserMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const closeOutside = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !menuRef.current?.contains(event.target)
      )
        setIsOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [isOpen]);

  return (
    <div ref={menuRef} className={styles.root}>
      <button
        ref={triggerRef}
        type="button"
        className={styles.trigger}
        aria-label={`Меню пользователя ${user.name}`}
        aria-expanded={isOpen}
        aria-controls="user-menu"
        onClick={() => setIsOpen(!isOpen)}
      >
        <svg
          className={styles.avatar}
          width="42"
          height="42"
          viewBox="0 0 42 42"
          aria-hidden="true"
        >
          <circle cx="21" cy="21" r="21" fill="#D9D9D9" />
          <circle cx="21" cy="13" r="7" fill="white" />
          <path d="M8 32c0-11 26-11 26 0-7 6-19 6-26 0Z" fill="white" />
        </svg>
        <span className={styles.name}>{user.name}</span>
        <svg
          width="14"
          height="10"
          viewBox="0 0 14 10"
          aria-hidden="true"
          className={isOpen ? styles.openChevron : undefined}
        >
          <path
            d="m2 2 5 5 5-5"
            stroke="currentColor"
            strokeWidth="2"
            fill="none"
          />
        </svg>
      </button>
      {isOpen && (
        <div id="user-menu" className={styles.panel}>
          <p className={styles.userName}>{user.name}</p>
          <p className={styles.email}>{user.email}</p>
          <Button
            onClick={() => {
              setIsOpen(false);
              onProfile?.();
            }}
          >
            Мой профиль
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setIsOpen(false);
              onSignOut?.();
            }}
          >
            Выйти
          </Button>
        </div>
      )}
    </div>
  );
}
