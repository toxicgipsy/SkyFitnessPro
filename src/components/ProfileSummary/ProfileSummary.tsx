import Avatar from '@/components/Avatar/Avatar';
import Button from '@/components/Button/Button';
import type { UserPreview } from '@/types/user';
import styles from './ProfileSummary.module.css';

type ProfileSummaryProps = { user: UserPreview; onSignOut: () => void };

export default function ProfileSummary({
  user,
  onSignOut,
}: ProfileSummaryProps) {
  const login = user.email.split('@')[0];
  return (
    <section className={styles.card} aria-label="Данные профиля">
      <Avatar size="large" />
      <div className={styles.details}>
        <h2 className={styles.name}>{user.name}</h2>
        <p className={styles.login}>Логин: {login}</p>
        <Button
          variant="outline"
          className={styles.signOut}
          onClick={onSignOut}
        >
          Выйти
        </Button>
      </div>
    </section>
  );
}
