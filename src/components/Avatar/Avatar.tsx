import styles from './Avatar.module.css';

type AvatarProps = { size?: 'small' | 'large' };

export default function Avatar({ size = 'small' }: AvatarProps) {
  return (
    <img
      className={`${styles.avatar} ${styles[size]}`}
      src="/icons/profile.svg"
      width={size === 'large' ? 197 : 42}
      height={size === 'large' ? 197 : 42}
      alt=""
    />
  );
}
