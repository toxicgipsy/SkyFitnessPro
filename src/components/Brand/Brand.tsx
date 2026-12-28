import { Link } from 'react-router';
import styles from './Brand.module.css';

export default function Brand() {
  return (
    <Link to="/" className={styles.brand} aria-label="SkyFitnessPro — главная">
      <img src="/icons/logo.svg" width="29" height="20" alt="" />
      <span>SkyFitnessPro</span>
    </Link>
  );
}
