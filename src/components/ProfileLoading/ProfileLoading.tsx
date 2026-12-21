import Container from '@/components/Container/Container';
import SiteHeader from '@/components/SiteHeader/SiteHeader';
import styles from './ProfileLoading.module.css';

export default function ProfileLoading({
  heading = 'Профиль',
}: {
  heading?: string;
}) {
  return (
    <>
      <SiteHeader showTagline={false} />
      <main
        className={styles.main}
        aria-busy="true"
        aria-label={`Загрузка: ${heading}`}
      >
        <Container>
          <h1 className={styles.heading}>{heading}</h1>
          <div className={styles.profile} aria-hidden="true">
            <span className={styles.avatar} />
            <div>
              <span className={styles.line} />
              <span className={styles.line} />
              <span className={styles.line} />
            </div>
          </div>
          <div className={styles.grid} aria-hidden="true">
            {[0, 1, 2].map((item) => (
              <div key={item} className={styles.card}>
                <span className={styles.cover} />
                <span className={styles.line} />
                <span className={styles.line} />
              </div>
            ))}
          </div>
        </Container>
      </main>
    </>
  );
}
