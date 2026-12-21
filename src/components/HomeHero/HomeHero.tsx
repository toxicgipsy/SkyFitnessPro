import styles from './HomeHero.module.css';

export default function HomeHero() {
  return (
    <section className={styles.hero} aria-labelledby="home-title">
      <h1 id="home-title" className={styles.title}>
        Начните заниматься спортом <br className={styles.desktopBreak} />и
        улучшите качество жизни
      </h1>
      <aside className={styles.callout}>
        Измени своё
        <br />
        тело за полгода!
      </aside>
    </section>
  );
}
