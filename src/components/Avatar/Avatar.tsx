import styles from './Avatar.module.css';

type AvatarProps = { size?: 'small' | 'large' };

export default function Avatar({ size = 'small' }: AvatarProps) {
  if (size === 'large')
    return (
      <img
        className={`${styles.avatar} ${styles.large}`}
        src="/icons/profile.svg"
        width="197"
        height="197"
        alt=""
      />
    );
  return (
    <svg
      className={`${styles.avatar} ${styles.small}`}
      width="42"
      height="42"
      viewBox="0 0 42 42"
      aria-hidden="true"
    >
      <circle cx="21" cy="21" r="21" fill="#D9D9D9" />
      <circle cx="21" cy="13" r="7" fill="white" />
      <path d="M8 32c0-11 26-11 26 0-7 6-19 6-26 0Z" fill="white" />
    </svg>
  );
}
