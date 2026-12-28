import Brand from '@/components/Brand/Brand';
import Button from '@/components/Button/Button';
import Container from '@/components/Container/Container';
import UserMenu from '@/components/UserMenu/UserMenu';
import type { UserPreview } from '@/types/user';
import styles from './SiteHeader.module.css';

type SiteHeaderProps = {
  showTagline?: boolean;
  onSignIn?: () => void;
  user?: UserPreview;
  onProfile?: () => void;
  onSignOut?: () => void;
};

export default function SiteHeader({
  onSignIn,
  showTagline = true,
  user,
  onProfile,
  onSignOut,
}: SiteHeaderProps) {
  return (
    <header className={styles.header}>
      <Container>
        <div className={styles.row}>
          <div className={styles.identity}>
            <Brand />
            {showTagline && (
              <p className={styles.tagline}>
                Онлайн-тренировки для занятий дома
              </p>
            )}
          </div>
          {user ? (
            <UserMenu user={user} onProfile={onProfile} onSignOut={onSignOut} />
          ) : (
            <Button compactOnMobile onClick={onSignIn}>
              Войти
            </Button>
          )}
        </div>
      </Container>
    </header>
  );
}
