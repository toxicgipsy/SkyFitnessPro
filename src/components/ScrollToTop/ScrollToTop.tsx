import Button from '@/components/Button/Button';
import styles from './ScrollToTop.module.css';

export default function ScrollToTop() {
  const handleClick = () => {
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <div className={styles.wrapper}>
      <Button onClick={handleClick} aria-label="Наверх, в начало страницы">
        Наверх ↑
      </Button>
    </div>
  );
}
